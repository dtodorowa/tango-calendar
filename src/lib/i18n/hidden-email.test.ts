import { describe, expect, it } from 'vitest';
import { hiddenEventEmail } from './hidden-email';

const url = 'https://example.test/dashboard/events/1';

describe('hiddenEventEmail', () => {
  it('names the event, the reason and the link in the recipient’s language', () => {
    const email = hiddenEventEmail('fr', { title: 'Milonga', reason: 'Doublon', url });
    expect(email.subject).toBe('Ton événement « Milonga » a été masqué');
    expect(email.text).toContain('Motif: Doublon');
    expect(email.text).toContain(url);
  });

  it('escapes user text in the html and keeps the subject on one line', () => {
    const email = hiddenEventEmail('en', {
      title: 'A\r\nBcc: x@example.test',
      reason: '<img src=x>\nSecond line',
      url
    });
    expect(email.subject).not.toMatch(/[\r\n]/);
    expect(email.html).toContain('&lt;img src=x&gt;<br>Second line');
    expect(email.html).not.toContain('<img');
  });
});
