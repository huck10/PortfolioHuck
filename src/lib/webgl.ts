export function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function createAfterDraw(
  gl: WebGLRenderingContext | WebGL2RenderingContext,
  setTimer: (id: number) => void,
  delayMs = 80
) {
  return (cb: () => void) => {
    const gl2 = gl as WebGL2RenderingContext;
    if (typeof gl2.fenceSync === 'function' && typeof gl2.getSyncParameter === 'function') {
      const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl2.flush();
      const poll = () => {
        const state = sync ? gl2.getSyncParameter(sync, gl2.SYNC_STATUS) : gl2.ALREADY_SIGNALED;
        if (state === gl2.UNSIGNALED) {
          setTimer(window.setTimeout(poll, 5));
        } else {
          if (sync) gl2.deleteSync(sync);
          setTimer(window.setTimeout(cb, delayMs));
        }
      };
      setTimer(window.setTimeout(poll, 5));
      return;
    }
    gl.flush();
    setTimer(window.setTimeout(cb, delayMs));
  };
}
