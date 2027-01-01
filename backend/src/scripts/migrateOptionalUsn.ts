import mongoose from 'mongoose';
import {env} from '../config/env.js';
import {User, normalizeUsn} from '../models/User.js';

async function migrateOptionalUsn() {
  console.log('[migrate:optional-usn] Connecting to MongoDB...');
  await mongoose.connect(env.mongodbUri, {serverSelectionTimeoutMS: 10000});

  const collection = User.collection;
  const existingIndexes = await collection.indexes();
  console.log(
    '[migrate:optional-usn] Existing indexes:',
    existingIndexes.map((idx) => idx.name).join(', ')
  );

  // 1. Drop legacy compound index if present
  const oldIndex = existingIndexes.find((idx) => idx.name === 'collegeId_1_usn_1');
  if (oldIndex) {
    console.log('[migrate:optional-usn] Dropping old index collegeId_1_usn_1...');
    await collection.dropIndex('collegeId_1_usn_1');
  }

  // 2. Normalize existing documents: unset null/empty/whitespace USNs, uppercase valid ones
  const allUsers = await User.find({}, {_id: 1, collegeId: 1, usn: 1}).lean();
  let unsetCount = 0;
  let normalizedCount = 0;

  for (const doc of allUsers) {
    const raw = doc.usn as unknown;
    const clean = normalizeUsn(raw);

    if (!clean) {
      if (raw !== undefined) {
        await collection.updateOne({_id: doc._id}, {$unset: {usn: ''}});
        unsetCount += 1;
      }
    } else if (clean !== raw) {
      await collection.updateOne({_id: doc._id}, {$set: {usn: clean}});
      normalizedCount += 1;
    }
  }

  console.log(
    `[migrate:optional-usn] Normalized ${normalizedCount} USN(s); unset ${unsetCount} empty/null USN(s).`
  );

  // 3. Check for duplicate non-empty (collegeId, usn) pairs before creating unique partial index
  const duplicates = await collection
    .aggregate([
      {$match: {usn: {$type: 'string'}}},
      {
        $group: {
          _id: {collegeId: '$collegeId', usn: '$usn'},
          count: {$sum: 1},
          ids: {$push: '$_id'},
        },
      },
      {$match: {count: {$gt: 1}}},
    ])
    .toArray();

  if (duplicates.length > 0) {
    console.error(
      '[migrate:optional-usn] ERROR: Cannot create partial unique index due to existing duplicate non-empty USNs:'
    );
    for (const dup of duplicates) {
      console.error(
        `  - collegeId=${dup._id.collegeId}, usn=${dup._id.usn}, count=${dup.count}`
      );
    }
    process.exitCode = 1;
    return;
  }

  // 4. Create the partial unique index
  console.log(
    '[migrate:optional-usn] Creating partial unique index on { collegeId: 1, usn: 1 }...'
  );
  await collection.createIndex(
    {collegeId: 1, usn: 1},
    {
      name: 'collegeId_1_usn_1',
      unique: true,
      partialFilterExpression: {usn: {$type: 'string'}},
    }
  );

  // 5. Verify final index state
  const finalIndexes = await collection.indexes();
  const verified = finalIndexes.find((idx) => idx.name === 'collegeId_1_usn_1');
  if (
    !verified ||
    !verified.unique ||
    !verified.partialFilterExpression
  ) {
    throw new Error('Index verification failed after creation.');
  }

  console.log(
    '[migrate:optional-usn] Verified partial unique index:',
    JSON.stringify({
      name: verified.name,
      key: verified.key,
      unique: verified.unique,
      partialFilterExpression: verified.partialFilterExpression,
    })
  );
  console.log('[migrate:optional-usn] Migration completed successfully.');
}

migrateOptionalUsn()
  .catch((err) => {
    console.error('[migrate:optional-usn] Failed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
