import toast from 'react-hot-toast'

// Success toasts
export const showSuccess = (message: string) => {
  return toast.success(message)
}

export const showSignUpSuccess = () => {
  return toast.success('Account created successfully! Please sign in to continue.', {
    duration: 4000,
  })
}

export const showSignInSuccess = () => {
  return toast.success('Welcome back! Redirecting...', {
    duration: 2000,
  })
}

export const showInvoiceProcessed = () => {
  return toast.success('Invoice processed successfully!', {
    duration: 3000,
  })
}

// Error toasts
export const showError = (message: string) => {
  return toast.error(message)
}

export const showAuthError = (message: string) => {
  return toast.error(`Authentication failed: ${message}`, {
    duration: 5000,
  })
}

export const showValidationError = (message: string) => {
  return toast.error(message, {
    duration: 4000,
  })
}

// Loading toasts
export const showLoading = (message: string) => {
  return toast.loading(message)
}

export const showProcessingInvoice = () => {
  return toast.loading('Processing your invoice...', {
    duration: 10000, // Longer duration for processing
  })
}

// Info toasts
export const showInfo = (message: string) => {
  return toast(message, {
    icon: 'ℹ️',
    duration: 3000,
  })
}

// Custom toast with promise (for async operations)
export const showPromiseToast = <T>(
  promise: Promise<T>,
  {
    loading,
    success,
    error,
  }: {
    loading: string
    success: string | ((data: T) => string)
    error: string | ((error: any) => string)
  }
) => {
  return toast.promise(promise, {
    loading,
    success,
    error,
  })
}

// Dismiss all toasts
export const dismissAllToasts = () => {
  toast.dismiss()
}

// Dismiss specific toast
export const dismissToast = (toastId: string) => {
  toast.dismiss(toastId)
} 