import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps } from "react";

// Hover дээр зөвхөн өнгө солигдоно — transition/анимаци байхгүй.

export type ButtonVariant = "primary" | "secondary" | "inverse" | "inverse-outline" | "danger";
export type ButtonSize = "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-button font-medium text-center " +
  "disabled:cursor-not-allowed disabled:opacity-60";

const variants: Record<ButtonVariant, string> = {
  // цагаан/primary 5.06:1, hover primary-dark 7.02:1
  primary: "bg-primary text-white hover:bg-primary-dark",
  // ink хүрээ, ink текст
  secondary: "border-2 border-ink text-ink hover:bg-white",
  // Усан дээр (primary дэвсгэр): цагаан товч, primary текст 5.06:1
  inverse: "bg-white text-primary hover:bg-bg",
  "inverse-outline": "border-2 border-white text-white hover:bg-primary-dark",
  // Устгах гэх мэт буцаалтгүй үйлдэл: цагаан/danger 6.5:1
  danger: "bg-danger text-white hover:underline",
};

const sizes: Record<ButtonSize, string> = {
  md: "min-h-11 px-4 py-2 text-body",
  lg: "min-h-12 px-6 py-3 text-body",
};

export function buttonClasses({
  variant = "primary",
  size = "md",
  className = "",
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}) {
  return `${base} ${variants[variant]} ${sizes[size]} ${className}`.trim();
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function Button({ variant, size, className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonClasses({ variant, size, className })} {...props} />;
}

type ButtonLinkProps = ComponentProps<typeof Link> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function ButtonLink({ variant, size, className, ...props }: ButtonLinkProps) {
  return <Link className={buttonClasses({ variant, size, className })} {...props} />;
}
