import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface PresentationDisplayProps {
  markdownContent: string;
}

const PresentationDisplay: React.FC<PresentationDisplayProps> = ({ markdownContent }) => {
  // Replace page breaks with a horizontal rule for visual separation in the preview.
  const previewContent = markdownContent.replace(/---PAGE BREAK---/g, '\n---\n');

  return (
    <div className="prose prose-lg max-w-none dark:prose-invert prose-headings:font-semibold prose-a:text-green-600 dark:prose-a:text-green-400 hover:prose-a:underline">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>
        {previewContent}
      </ReactMarkdown>
    </div>
  );
};

export default PresentationDisplay;