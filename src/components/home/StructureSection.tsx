import {Check, Copy} from 'lucide-react';
import {useState} from 'react';
import {Container} from '@/src/components/ui/Container';
import {directoryTreeSnippet, siteConfig} from '@/src/config/site';

export function StructureSection() {
  const [copied, setCopied] = useState(false);

  async function handleCopyTree() {
    try {
      await navigator.clipboard.writeText(directoryTreeSnippet);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = directoryTreeSnippet;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'absolute';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <section id="structure" className="border-b border-stone-200 bg-white py-16 sm:py-24">
      <Container>
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-stone-950 sm:text-3xl [text-wrap:balance]">
              Project Structure
            </h2>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-stone-600">
              Source files are organized by responsibility so new features can be added
              incrementally while keeping the root entry point concise.
            </p>

            <dl className="mt-10 divide-y divide-stone-200 border-y border-stone-200">
              {siteConfig.directories.map((entry) => (
                <div
                  key={entry.path}
                  className="grid grid-cols-1 gap-1.5 py-4 sm:grid-cols-12 sm:gap-4"
                >
                  <dt className="font-mono text-sm font-medium text-stone-900 sm:col-span-5">
                    {entry.path}
                  </dt>
                  <dd className="text-sm leading-relaxed text-stone-600 sm:col-span-7">
                    {entry.purpose}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="lg:col-span-5 lg:pt-2">
            <div className="rounded-lg border border-stone-200 bg-[#fafaf9] p-5 sm:p-6">
              <div className="flex items-center justify-between gap-4 border-b border-stone-200 pb-4">
                <span className="font-display text-sm font-semibold text-stone-900">
                  Source Tree
                </span>
                <button
                  type="button"
                  onClick={handleCopyTree}
                  className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-md border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-800 whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy Tree</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="mt-4 overflow-x-auto font-mono text-xs leading-6 text-stone-700">
                <code>{directoryTreeSnippet}</code>
              </pre>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
