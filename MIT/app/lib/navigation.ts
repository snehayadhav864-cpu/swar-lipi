// Navigation utilities for proper routing
export const redirectTo = (path: string) => {
  if (typeof window !== 'undefined') {
    window.location.href = path
  }
}

export const redirectToHome = () => redirectTo('/')
export const redirectToDashboard = () => redirectTo('/dashboard')
export const redirectToArchive = () => redirectTo('/archive')