export type RegistrantInput = {
  name: string;
  address: string;
  email: string;
  contact_number: string;
  birthday?: string | null;
};

export type Errors = Partial<Record<keyof RegistrantInput, string>>;

export function validate(input: RegistrantInput, isAdmin = false): Errors {
  const errors: Errors = {};

  if (!input.name?.trim()) errors.name = "Name is required.";
  else if (!/^[A-Za-zÀ-ÿ\s.'-]{2,}$/.test(input.name.trim()))
    errors.name = "Name must contain letters only (min 2).";

  if (!input.address?.trim()) errors.address = "Address is required.";
  else if (input.address.trim().length < 5)
    errors.address = "Address is too short.";

  if (!input.email?.trim()) errors.email = "Email is required.";
  else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(input.email.trim()))
    errors.email = "Enter a valid email address.";

  if (!input.contact_number?.trim())
    errors.contact_number = "Contact number is required.";
  else if (!/^[0-9+\- ]{7,15}$/.test(input.contact_number.trim()))
    errors.contact_number = "Enter a valid contact number (7-15 digits).";

  if (isAdmin) {
    if (!input.birthday) errors.birthday = "Birthday is required.";
    else if (new Date(input.birthday) > new Date())
      errors.birthday = "Birthday cannot be in the future.";
  }

  return errors;
}