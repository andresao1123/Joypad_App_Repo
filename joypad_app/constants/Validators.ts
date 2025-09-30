export class Validators {
  static email = {
    onChange: ({ value }: { value: string }) =>
      !value.includes("@") ? "Enter a valid email" : undefined,
  };

  static password = {
    onChange: ({ value }: { value: string }) =>
      value.length < 6 ? "Minimum 6 characters" : undefined,
  };

  static required(fieldName = "This field") {
    return {
      onChange: ({ value }: { value: string }) =>
        !value || value.trim().length === 0
          ? `${fieldName} is required`
          : undefined,
    };
  }

  static minLength(minLength: number, fieldName = "This field") {
    return {
      onChange: ({ value }: { value: string }) =>
        value.length < minLength
          ? `${fieldName} must be at least ${minLength} characters`
          : undefined,
    };
  }

  static maxLength(maxLength: number, fieldName = "This field") {
    return {
      onChange: ({ value }: { value: string }) =>
        value.length > maxLength
          ? `${fieldName} must be no more than ${maxLength} characters`
          : undefined,
    };
  }

  static exactLength(exactLength: number, fieldName = "This field") {
    return {
      onChange: ({ value }: { value: string }) =>
        value.length !== exactLength
          ? `${fieldName} must be exactly ${exactLength} characters`
          : undefined,
    };
  }

  static emailFormat = {
    onChange: ({ value }: { value: string }) => {
      if (!value) return undefined;
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return !emailRegex.test(value)
        ? "Enter a valid email address"
        : undefined;
    },
  };

  static url = {
    onChange: ({ value }: { value: string }) => {
      if (!value) return undefined;
      try {
        new URL(value);
        return undefined;
      } catch {
        return "Enter a valid URL";
      }
    },
  };

  static phone = {
    onChange: ({ value }: { value: string }) => {
      if (!value) return undefined;
      const phoneRegex = /^\+?[\d\s\-\(\)]+$/;
      return !phoneRegex.test(value) ? "Enter a valid phone number" : undefined;
    },
  };

  static numeric = {
    onChange: ({ value }: { value: string }) => {
      if (!value) return undefined;
      return isNaN(Number(value)) ? "Must be a valid number" : undefined;
    },
  };

  static integer = {
    onChange: ({ value }: { value: string }) => {
      if (!value) return undefined;
      const num = Number(value);
      return isNaN(num) || !Number.isInteger(num)
        ? "Must be a valid integer"
        : undefined;
    },
  };

  static positiveNumber = {
    onChange: ({ value }: { value: string }) => {
      if (!value) return undefined;
      const num = Number(value);
      return isNaN(num) || num <= 0 ? "Must be a positive number" : undefined;
    },
  };

  static strongPassword = {
    onChange: ({ value }: { value: string }) => {
      if (!value) return undefined;
      if (value.length < 8) return "Password must be at least 8 characters";
      if (!/(?=.*[a-z])/.test(value))
        return "Password must contain at least one lowercase letter";
      if (!/(?=.*[A-Z])/.test(value))
        return "Password must contain at least one uppercase letter";
      if (!/(?=.*\d)/.test(value))
        return "Password must contain at least one number";
      return undefined;
    },
  };

  static username = {
    onChange: ({ value }: { value: string }) => {
      if (!value) return undefined;
      const usernameRegex = /^[a-zA-Z0-9_-]+$/;
      if (!usernameRegex.test(value))
        return "Username can only contain letters, numbers, underscores, and dashes";
      if (value.length < 3) return "Username must be at least 3 characters";
      if (value.length > 20)
        return "Username must be no more than 20 characters";
      return undefined;
    },
  };

  static noSpecialChars(fieldName = "This field") {
    return {
      onChange: ({ value }: { value: string }) => {
        if (!value) return undefined;
        const specialCharsRegex = /[^a-zA-Z0-9\s]/;
        return specialCharsRegex.test(value)
          ? `${fieldName} cannot contain special characters`
          : undefined;
      },
    };
  }

  static date = {
    onChange: ({ value }: { value: string }) => {
      if (!value) return undefined;
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dateRegex.test(value)) return "Date must be in YYYY-MM-DD format";

      const date = new Date(value);
      return isNaN(date.getTime()) ? "Enter a valid date" : undefined;
    },
  };

  static postalCode = {
    onChange: ({ value }: { value: string }) => {
      if (!value) return undefined;
      const postalRegex = /^[A-Za-z0-9\s-]+$/;
      return !postalRegex.test(value) ? "Enter a valid postal code" : undefined;
    },
  };

  static creditCard = {
    onChange: ({ value }: { value: string }) => {
      if (!value) return undefined;
      // Remove spaces and dashes
      const cleanValue = value.replace(/[\s-]/g, "");
      const cardRegex = /^\d{13,19}$/;
      return !cardRegex.test(cleanValue)
        ? "Enter a valid credit card number"
        : undefined;
    },
  };

  static age(minAge = 18, maxAge = 120) {
    return {
      onChange: ({ value }: { value: string }) => {
        if (!value) return undefined;
        const age = Number(value);
        if (isNaN(age) || !Number.isInteger(age))
          return "Age must be a valid number";
        if (age < minAge) return `Must be at least ${minAge} years old`;
        if (age > maxAge) return `Must be no more than ${maxAge} years old`;
        return undefined;
      },
    };
  }

  static range(min: number, max: number, fieldName = "This field") {
    return {
      onChange: ({ value }: { value: string }) => {
        if (!value) return undefined;
        const num = Number(value);
        if (isNaN(num)) return `${fieldName} must be a valid number`;
        if (num < min || num > max)
          return `${fieldName} must be between ${min} and ${max}`;
        return undefined;
      },
    };
  }

  static fileSize(maxSizeInBytes: number) {
    return {
      onChange: ({ value }: { value: any }) => {
        if (!value) return undefined;
        // Assuming value is a File object or has size property
        if (value.size && value.size > maxSizeInBytes) {
          const maxSizeMB = (maxSizeInBytes / (1024 * 1024)).toFixed(1);
          return `File size must be less than ${maxSizeMB}MB`;
        }
        return undefined;
      },
    };
  }

  static fileType(allowedTypes: string[]) {
    return {
      onChange: ({ value }: { value: any }) => {
        if (!value) return undefined;
        if (value.type && !allowedTypes.includes(value.type)) {
          return `File type must be one of: ${allowedTypes.join(", ")}`;
        }
        return undefined;
      },
    };
  }

  static combine(...validators: any[]) {
    return {
      onChange: ({ value }: { value: any }) => {
        for (const validator of validators) {
          const result = validator.onChange({ value });
          if (result) return result;
        }
        return undefined;
      },
    };
  }
}
