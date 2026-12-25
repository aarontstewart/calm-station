import { useEffect, useRef } from 'react';

function isPointerOutsideDialog(
  event: PointerEvent,
  dialog: HTMLDialogElement
): boolean {
  const rect = dialog.getBoundingClientRect();
  return (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  );
}

/**
 * Coordinates a React `open` boolean with a native `<dialog>` opened via
 * `showModal()`, including a pointerdown/pointerup outside-rect fallback for
 * browsers without native `closedby="any"` support.
 */
export function useModalDialog(
  open: boolean,
  onClose: () => void,
  lightDismiss = true
) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        try {
          dialog.showModal();
        } catch {
          // Guard if dialog was already open or detached during render
        }
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleNativeClose = () => {
      dialog.returnValue = '';
      onCloseRef.current();
    };

    dialog.addEventListener('close', handleNativeClose);

    if (!lightDismiss) {
      return () => {
        dialog.removeEventListener('close', handleNativeClose);
      };
    }

    // Fallback light-dismiss when native `closedby="any"` is unavailable
    const supportsClosedBy =
      typeof HTMLDialogElement !== 'undefined' &&
      'closedBy' in HTMLDialogElement.prototype;

    if (supportsClosedBy) {
      return () => {
        dialog.removeEventListener('close', handleNativeClose);
      };
    }

    let pressedOutside = false;

    const handlePointerDown = (event: PointerEvent) => {
      pressedOutside = dialog.open && isPointerOutsideDialog(event, dialog);
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (pressedOutside && dialog.open && isPointerOutsideDialog(event, dialog)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', handlePointerDown);
    dialog.addEventListener('pointerup', handlePointerUp);

    return () => {
      dialog.removeEventListener('close', handleNativeClose);
      dialog.removeEventListener('pointerdown', handlePointerDown);
      dialog.removeEventListener('pointerup', handlePointerUp);
    };
  }, [lightDismiss]);

  return dialogRef;
}

export const DIALOG_LIGHT_DISMISS_ATTRS = {
  closedby: 'any',
} as Record<string, string>;

export const DIALOG_CLOSE_REQUEST_ATTRS = {
  closedby: 'closerequest',
} as Record<string, string>;
