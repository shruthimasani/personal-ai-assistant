// Simple markdown renderer for chat messages
export const renderMarkdown = (text) => {
    if (!text) return '';

    // Convert markdown to HTML
    let html = text
        // Bold text
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        // Italic text
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        // Code blocks
        .replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>')
        // Inline code
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        // Links
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
        // Line breaks
        .replace(/\n/g, '<br>')
        // Lists
        .replace(/^\s*[-*+]\s+(.+)$/gm, '<li>$1</li>')
        // Numbered lists
        .replace(/^\s*\d+\.\s+(.+)$/gm, '<li>$1</li>');

    // Wrap lists in ul/ol tags
    if (html.includes('<li>')) {
        html = html.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>');
    }

    return html;
};

// Sanitize HTML to prevent XSS
export const sanitizeHtml = (html) => {
    const div = document.createElement('div');
    div.textContent = html;
    return div.innerHTML;
};

// Combine markdown rendering with sanitization
export const safeMarkdownRender = (text) => {
    const html = renderMarkdown(text);
    return sanitizeHtml(html);
};
