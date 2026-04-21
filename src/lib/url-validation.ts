import { translate, type AppLocale } from "@/lib/i18n";

export type HttpUrlValidationResult =
  | {
      isValid: true;
      normalizedUrl: string;
    }
  | {
      isValid: false;
      message: string;
    };

export function validateHttpUrlInput(
  rawValue: string,
  locale: AppLocale = "ja",
): HttpUrlValidationResult {
  const trimmedValue = rawValue.trim();

  if (trimmedValue.length === 0) {
    return {
      isValid: false,
      message: translate(locale, "validation.urlRequired"),
    };
  }

  try {
    const parsedUrl = new URL(trimmedValue);

    if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
      return {
        isValid: false,
        message: translate(locale, "validation.urlHttpOnly"),
      };
    }

    return {
      isValid: true,
      normalizedUrl: trimmedValue,
    };
  } catch {
    return {
      isValid: false,
      message: translate(locale, "validation.urlInvalid"),
    };
  }
}
