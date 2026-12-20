# 🤝 Contributing to Santheza

Welcome to **Santheza!** 💚

Santheza is a student marketplace built for students of **Gopalan College of Engineering and Management (GCEM), Bengaluru**.

Our goal is to make buying and selling second-hand products within our college community simple, affordable and accessible.

We welcome students, developers, designers and beginners to contribute. You don't need to be an expert. Every meaningful contribution matters!

---

## 📌 Project Status

Santheza is currently under active development.

### ✅ Completed
- Initial React, TypeScript, Vite and Tailwind setup.
- Brand identity and initial design system.
- Homepage and marketplace exploration.
- Product cards and product detail pages.
- Product search, filtering and sorting.
- Wishlist foundation.
- Mock product data and service layer.
- Initial GitHub documentation.

### 🚧 Remaining Development

**1. Student Experience**
- Student registration and login.
- Email OTP and student verification.
- USN and college ID verification.
- Student dashboard and profile.
- Forgot and reset password.

**2. Buyer & Seller Features**
- Create, edit and delete listings.
- Upload up to five product images.
- Mark products as sold.
- Listing expiry and renewal.
- Wishlist and seller contact.
- WhatsApp and in-app messaging.
- UPI and cash payment coordination.

**3. Admin Dashboard**
- Student management and verification.
- Product management and moderation.
- Report management.
- Category management.
- Marketplace analytics.
- College announcements.

**4. College-Specific Features**
- Department and semester filters.
- Academic books, notes and lab materials.
- Engineering project components and equipment.
- Hostel and student essentials.

**5. Final Frontend Work**
- Premium responsive design.
- Interactive 3D elements and animations.
- Loading, empty and error states.
- Functional testing and bug fixes.
- Code quality and performance improvements.

### 🔮 Future Backend Development
- Node.js and Express.js.
- MongoDB.
- Secure authentication and role-based authorization.
- Real email OTP and student verification.
- Cloud image storage.
- Persistent messaging and notifications.
- Automated listing expiry.
- Deployment and monitoring.

*Project statuses may change as development progresses. Check the latest code and GitHub Issues before starting a contribution.*

---

# 1. Prerequisites

Install the following software:

| Software | Download |
|---|---|
| Git | https://git-scm.com/downloads |
| Node.js (LTS) | https://nodejs.org/ |
| VS Code | https://code.visualstudio.com/ |
| GitHub Account | https://github.com/ |

Check your installation:

```bash
git --version
node -v
npm -v
```

# 2. Get the Project

### Recommended: Fork the repository

1. Open the Santheza GitHub repository.
2. Click **Fork**.
3. Create a copy under your GitHub account.
4. Open your fork and copy its HTTPS URL.

Clone your fork:

```bash
git clone YOUR_FORK_URL
```

Alternatively, authorized collaborators can clone the original repository:

```bash
git clone https://github.com/satyammishra8-1/SANTHEZA.git
```

Navigate into the project:

```bash
cd SANTHEZA
```

# 3. Open and Run the Project

Open the project in VS Code:

```bash
code .
```

Open the terminal and install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in your terminal, usually:

```text
http://localhost:5173
```

You are now running Santheza locally! 🚀

# 4. Find Something to Contribute

You can contribute in several areas:

- **Frontend:** React components, pages and functionality.
- **UI/UX:** Responsive design, animations and visual improvements.
- **Marketplace:** Search, filters, listings and wishlist.
- **Student Experience:** Authentication, profiles and dashboards.
- **Admin:** Management, analytics and moderation.
- **College Features:** Academic materials and department-based discovery.
- **Testing:** Bug fixes, functionality and performance.
- **Documentation:** Improve setup guides and project documentation.

Before starting a major feature, check existing GitHub Issues or discuss it with the maintainers.

# 5. Create a Branch

Please do not work directly on the `main` branch.

Update your local main branch:

```bash
git checkout main
git pull origin main
```

Create a new branch:

For features:

```bash
git checkout -b feature/your-feature-name
```

For bug fixes:

```bash
git checkout -b fix/your-bug-name
```

Examples:

```bash
git checkout -b feature/department-filter
git checkout -b fix/mobile-navbar
```

# 6. Development Guidelines

Please follow these guidelines:

- Write simple, clean and readable code.
- Use meaningful variable and component names.
- Use TypeScript properly.
- Follow the existing project structure.
- Reuse components where appropriate.
- Avoid unnecessary dependencies and duplicated code.
- Preserve existing functionality.
- Handle errors and invalid inputs.
- Make changes responsive.
- Do not commit passwords, API keys, tokens or `.env` files.
- Understand your changes before submitting them.

# 7. Test Your Changes

Before submitting:

```bash
npm run build
```

If available, run TypeScript checks:

```bash
npx tsc --noEmit
```

Also verify that:

- Your changes work correctly.
- Existing features are not broken.
- No console errors are introduced.
- Routes and navigation work.
- Desktop and mobile layouts work properly.

# 8. Commit Your Changes

Check your changes:

```bash
git status
```

Stage and commit:

```bash
git add .
git commit -m "feat: add department-based product filtering"
```

Example commit messages:

```text
feat: add student profile management
feat: improve marketplace search
fix: resolve mobile navigation issue
fix: correct wishlist persistence
style: improve product card layout
docs: update project documentation
test: add listing service tests
```

# 9. Push Your Branch

```bash
git push -u origin YOUR_BRANCH_NAME
```

For example:

```bash
git push -u origin feature/department-filter
```

If you forked the repository, push to your fork.

# 10. Create a Pull Request

After pushing:

1. Open your GitHub repository.
2. Click **Compare & pull request**.
3. Set the original Santheza repository as the base repository.
4. Select `main` as the base branch.
5. Select your contribution branch.
6. Add a clear description.
7. Submit your Pull Request.

### Pull Request Template

```markdown
## What did you change?

Describe your contribution.

## Why was this change needed?

Explain the problem or improvement.

## Screenshots

Add screenshots if applicable.

## Testing

- [ ] Tested locally
- [ ] Build successful
- [ ] Existing functionality checked
- [ ] No known errors
```

Maintainers will review your Pull Request and may request changes before merging.

---

# 11. Important Rules

1. Do not push directly to `main`.
2. Do not commit secrets or personal information.
3. Do not remove existing functionality without approval.
4. Do not overwrite another contributor's work.
5. Do not introduce unnecessary dependencies.
6. Do not submit unrelated changes in one Pull Request.
7. Test your changes before submitting.
8. Be respectful and supportive of other contributors.

---

# 12. Need Help?

If you face any issues:

- Open a GitHub Issue.
- Explain the problem clearly.
- Share error messages and screenshots.
- Ask questions if you are stuck.

Beginners are welcome. We encourage everyone to learn and contribute.

---

## 💚 Let's Build Santheza Together!

Santheza is more than a marketplace. It is an initiative to make our college community more connected through technology.

Whether you fix a small bug, improve the interface or develop a new feature, your contribution matters.

**Learn. Build. Collaborate. Contribute.**

Happy Coding! 🚀

---

**Project:** Santheza  
**Institution:** Gopalan College of Engineering and Management, Bengaluru

**Repository:** https://github.com/satyammishra8-1/SANTHEZA
