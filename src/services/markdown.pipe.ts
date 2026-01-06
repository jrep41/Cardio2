
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'markdown',
  standalone: true
})
export class MarkdownPipe implements PipeTransform {
  transform(value: string): string {
    if (!value) return '';
    
    let html = value
      // Headers
      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
      .replace(/^## (.*$)/gim, '<h2>$1</h2>')
      .replace(/^# (.*$)/gim, '<h1>$1</h1>')
      // Bold
      .replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>')
      // Lists
      .replace(/^\s*-\s(.*)$/gim, '<li>$1</li>')
      // Line breaks
      .replace(/\n/gim, '<br>');

    // Wrap lists if they exist (simple heuristic)
    if (html.includes('<li>')) {
        html = html.replace(/<li>.*<\/li>/s, '<ul>$&</ul>');
    }

    return html;
  }
}
