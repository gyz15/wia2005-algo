import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface InfoPageProps {
  title: string;
  content: string;
}

export function InfoPage({ title, content }: InfoPageProps) {
  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="p-6 border-b border-border shrink-0">
        <h1 className="text-2xl font-bold">{title}</h1>
      </div>
      <div className="flex-1 overflow-auto p-6">
        <div className="prose prose-sm max-w-none dark:prose-invert">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {content}
          </ReactMarkdown>
        </div>
      </div>
    </div>
  );
}
