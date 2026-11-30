import { useEffect } from "react";

/**
 * FormInputProtector - Completely disable glass morphism during form usage
 */
export function FormInputProtector() {
  useEffect(() => {
    // Add form protection class
    document.body.classList.add('form-active');
    
    // Complete glass morphism shutdown during form usage
    const style = document.createElement('style');
    style.id = 'form-protection-styles';
    style.textContent = `
      /* COMPLETELY disable all glass morphism interactions */
      .form-active .glass-interactive {
        transform: none !important;
        transition: none !important;
        pointer-events: none !important;
      }
      
      .form-active .glass-interactive:hover {
        transform: none !important;
      }
      
      /* Re-enable only form elements and necessary UI */
      .form-active input,
      .form-active textarea,
      .form-active select,
      .form-active button,
      .form-active label,
      .form-active [role="button"],
      .form-active [role="checkbox"],
      .form-active [role="radio"],
      .form-active [role="combobox"],
      .form-active [role="option"],
      .form-active [data-radix-select-viewport],
      .form-active [data-radix-popper-content-wrapper],
      .form-active .close-button,
      .form-active .form-container,
      .form-active .form-content {
        pointer-events: auto !important;
        transform: none !important;
        position: relative !important;
        z-index: 1000 !important;
      }
      
      /* Form element specific styles - allow normal styling */
      .form-active input,
      .form-active textarea {
        cursor: text !important;
        user-select: text !important;
      }
      
      /* Ensure form containers are clickable */
      .form-active .form-container,
      .form-active [data-form-container] {
        pointer-events: auto !important;
        z-index: 999 !important;
        position: relative !important;
      }
    `;
    document.head.appendChild(style);
    
    return () => {
      document.body.classList.remove('form-active');
      const styleElement = document.getElementById('form-protection-styles');
      if (styleElement) {
        styleElement.remove();
      }
    };
  }, []);

  return null;
}