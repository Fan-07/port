export const mailtoUrl = (email) => `mailto:${email}`;
export const gmailUrl = (email) =>
  `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`;
