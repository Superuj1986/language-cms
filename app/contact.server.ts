export function contactEmail() {
  const email = process.env.CONTACT_EMAIL?.trim();
  return email && /^[-a-z0-9._+]+@[a-z0-9.-]+\.[a-z]+$/i.test(email)
    ? email
    : null;
}
