import type { Meta, StoryObj } from '@storybook/react';
import { MarkdownRenderer } from '../../ui/markdown/markdown-viewer';

const meta: Meta<typeof MarkdownRenderer> = {
	title: 'Markdown',
	component: MarkdownRenderer,
	tags: ['autodocs'],
	parameters: {
		layout: 'centered',
	},
};

export default meta;
type Story = StoryObj<typeof meta>;

// Basic Markdown examples
export const Heading: Story = {
	args: {
		children: '# Heading 1\n## Heading 2\n### Heading 3',
	},
	name: '01. Headings',
};

export const TextFormatting: Story = {
	args: {
		children: '**Bold text** *Italic text* ~~Strikethrough~~ `Inline code`',
	},
	name: '02. Text Formatting',
};

export const Lists: Story = {
	args: {
		children: [
			'- Unordered item 1',
			'- Unordered item 2',
			'',
			'1. Ordered item 1',
			'2. Ordered item 2',
		].join('\n'),
	},
	name: '03. Lists',
};

// Code examples
export const InlineCode: Story = {
	args: {
		children: 'Use `console.log()` for debugging',
	},
	name: '04. Inline Code',
};

export const CodeBlockWithLanguage: Story = {
	args: {
		children:
			'```javascript\nconst message = "Hello World";\nconsole.log(message);\n```',
	},
	name: '05. Code Block with Language',
};

export const CodeBlockWithoutLanguage: Story = {
	args: {
		children: '```\nThis is a plain code block\n```',
	},
	name: '06. Code Block without Language',
};

// Mixed content examples
export const MixedMarkdownAndHtml: Story = {
	args: {
		children: [
			'## Markdown Section',
			'<div style="background: #f0f0f0; padding: 1rem; border-radius: 4px;">',
			'  <p>This is an <strong>HTML</strong> section within Markdown</p>',
			'</div>',
			'**Markdown** continues here with a list:',
			'- Item 1',
			'- Item 2',
		].join('\n'),
	},
	name: '07. Mixed Markdown and HTML',
};

// HTML-heavy examples
export const HtmlWithStyles: Story = {
	args: {
		children: [
			'<div style="border: 1px solid #ddd; padding: 1rem; border-radius: 8px; background: #f9f9f9;">',
			'  <h3 style="color: #333; margin-top: 0;">Styled HTML</h3>',
			'  <p style="color: #666;">This content uses inline styles</p>',
			'  <ul style="padding-left: 1.5rem;">',
			'    <li>List item 1</li>',
			'    <li>List item 2</li>',
			'  </ul>',
			'</div>',
		].join('\n'),
	},
	name: '08. HTML with Styles',
};

export const HtmlTables: Story = {
	args: {
		children: [
			'<table style="width: 100%; border-collapse: collapse;">',
			'  <thead>',
			'    <tr style="background-color: #f2f2f2;">',
			'      <th style="padding: 8px; border: 1px solid #ddd;">Header 1</th>',
			'      <th style="padding: 8px; border: 1px solid #ddd;">Header 2</th>',
			'    </tr>',
			'  </thead>',
			'  <tbody>',
			'    <tr>',
			'      <td style="padding: 8px; border: 1px solid #ddd;">Data 1</td>',
			'      <td style="padding: 8px; border: 1px solid #ddd;">Data 2</td>',
			'    </tr>',
			'  </tbody>',
			'</table>',
		].join('\n'),
	},
	name: '09. HTML Tables',
};

// Realistic chat response examples
export const ChatResponseSimple: Story = {
	args: {
		children:
			"Hello! I'd be happy to help with that. Here are some options:\n1. First option\n2. Second option\n3. Third option",
	},
	name: '10. Simple Chat Response',
};

export const ChatResponseWithCode: Story = {
	args: {
		children: [
			"To solve this issue, you'll need to:",
			'',
			'1. Install the required package:',
			'```bash',
			'npm install package-name',
			'```',
			'',
			'2. Then use it in your code:',
			'```javascript',
			"const package = require('package-name');",
			'package.doSomething();',
			'```',
		].join('\n'),
	},
	name: '11. Chat Response with Code',
};

export const ChatResponseMixedFormats: Story = {
	args: {
		children: [
			"Here's a comprehensive answer:",
			'',
			'**Key Points:**',
			'- Point 1: Important information',
			'- Point 2: More details',
			'',
			"<div class='note' style='background: #e7f5ff; padding: 12px; border-left: 4px solid #4dabf7; margin: 16px 0;'>",
			'  <strong>Note:</strong> This is a special note with HTML formatting',
			'</div>',
			'',
			'```python',
			'def example_function():',
			"    print('Python code example')",
			'```',
			'',
			'Let me know if you need clarification!',
		].join('\n'),
	},
	name: '12. Mixed Format Chat Response',
};

// Edge cases
export const EmptyContent: Story = {
	args: {
		children: '',
	},
	name: '13. Empty Content',
};

export const OnlyHtml: Story = {
	args: {
		children: '<div><p>This content contains only HTML, no Markdown</p></div>',
	},
	name: '14. Only HTML',
};

export const LongTextWithLineBreaks: Story = {
	args: {
		children: [
			'This is a very long text that contains line breaks\n\n',
			'and multiple paragraphs to test how the renderer handles\n',
			'extended content with different formatting like **bold** or _italic_\n\n',
			'```\nand even code blocks\n```\n\n',
			'And more text continuing afterwards...'.repeat(5),
		].join(''),
	},
	name: '15. Long Text with Line Breaks',
};

// Special characters
export const SpecialCharacters: Story = {
	args: {
		children: [
			'## Text with Special Characters',
			'',
			'- Quotes: "Double" and \'Single\'',
			'- Symbols: © ® ™ € ¥ £ §',
			'- Code with symbols: `const price = "€10"`',
			'- HTML entities: &amp; &lt; &gt; &quot;',
		].join('\n'),
	},
	name: '16. Special Characters',
};

// Complex nested structures
export const NestedStructures: Story = {
	args: {
		children: [
			'<div style="border: 1px solid #eee; padding: 1rem; margin: 1rem 0;">',
			'  <h3>Nested HTML</h3>',
			'  <p>This contains <strong>nested</strong> elements:</p>',
			'  <ul>',
			'    <li>Item <code>1</code></li>',
			'    <li>Item <em>2</em></li>',
			'  </ul>',
			'  <blockquote>',
			'    **Markdown** inside HTML!',
			'  </blockquote>',
			'</div>',
		].join('\n'),
	},
	name: '17. Nested Structures',
};

export const WithImage: Story = {
	args: {
		children: [
			'## Image Example',
			'',
			'<img src="https://picsum.photos/200/300" alt="Placeholder Image" style="border-radius: 8px; box-shadow: 0 4px 8px rgba(0,0,0,0.1);" />',
		].join('\n'),
	},
	name: '18. With Image (HTML)',
};
