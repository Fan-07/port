import { test, expect } from 'vitest';
import { mailtoUrl, gmailUrl } from '../src/lib/contact.js';

test('gmail url', () => expect(gmailUrl('kuikelprabhav@gmail.com')).toBe('https://mail.google.com/mail/?view=cm&fs=1&to=kuikelprabhav%40gmail.com'));
test('mailto', () => expect(mailtoUrl('kuikelprabhav@gmail.com')).toBe('mailto:kuikelprabhav@gmail.com'));
