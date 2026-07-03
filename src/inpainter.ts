/**
 * Custom Client-Side Inpainting Algorithm for Canvas.
 * It uses a multi-pass pixel propagation approach:
 * 1. Find all masked pixels (where the mask alpha > 10).
 * 2. Iteratively fill the edges of the mask using the average colors of non-masked neighboring pixels.
 * 3. Apply a localized box blur on the boundary pixels to blend smoothly.
 */
export function inpaint(
  imageCanvas: HTMLCanvasElement,
  maskCanvas: HTMLCanvasElement,
  onProgress?: (progress: number) => void
): Promise<void> {
  return new Promise((resolve) => {
    const width = imageCanvas.width;
    const height = imageCanvas.height;

    const imgCtx = imageCanvas.getContext('2d');
    const maskCtx = maskCanvas.getContext('2d');

    if (!imgCtx || !maskCtx) {
      resolve();
      return;
    }

    const imgData = imgCtx.getImageData(0, 0, width, height);
    const maskData = maskCtx.getImageData(0, 0, width, height);

    const imgPixels = imgData.data;
    const maskPixels = maskData.data;

    // 1D arrays to keep track of mask state (true = masked, false = unmasked)
    const isMasked = new Uint8Array(width * height);
    let totalMasked = 0;

    for (let i = 0; i < width * height; i++) {
      // If mask pixel has high red channel or alpha, consider it masked.
      // Our UI brush will draw using a specific color, but any alpha > 10 is considered a mask.
      const maskIdx = i * 4;
      const isRed = maskPixels[maskIdx] > 150 && maskPixels[maskIdx + 1] < 100 && maskPixels[maskIdx + 2] < 100;
      const isAlpha = maskPixels[maskIdx + 3] > 10;
      
      if (isRed || isAlpha) {
        isMasked[i] = 1;
        totalMasked++;
      } else {
        isMasked[i] = 0;
      }
    }

    if (totalMasked === 0) {
      resolve();
      return;
    }

    // Work on copies of the arrays
    const outputPixels = new Uint8ClampedArray(imgPixels);
    const currentMask = new Uint8Array(isMasked);

    // Multi-pass propagation
    const maxPasses = 35;
    let remainingMasked = totalMasked;
    let pass = 0;

    const inpaintTick = () => {
      if (pass >= maxPasses || remainingMasked === 0) {
        // Apply final smoothing blur to the boundaries of the inpainted region
        applyBoundarySmoothing(outputPixels, isMasked, width, height);
        
        // Write pixels back to canvas
        imgData.data.set(outputPixels);
        imgCtx.putImageData(imgData, 0, 0);
        
        if (onProgress) onProgress(100);
        resolve();
        return;
      }

      let filledThisPass = 0;
      const nextMask = new Uint8Array(currentMask);

      // Loop through all pixels
      for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
          const idx = y * width + x;

          if (currentMask[idx] === 1) {
            // Find surrounding unmasked neighbors in a 3x3 grid
            let rSum = 0, gSum = 0, bSum = 0;
            let neighborCount = 0;

            for (let ny = -1; ny <= 1; ny++) {
              for (let nx = -1; nx <= 1; nx++) {
                if (ny === 0 && nx === 0) continue;
                const nIdx = (y + ny) * width + (x + nx);
                if (currentMask[nIdx] === 0) {
                  const pixelIdx = nIdx * 4;
                  rSum += outputPixels[pixelIdx];
                  gSum += outputPixels[pixelIdx + 1];
                  bSum += outputPixels[pixelIdx + 2];
                  neighborCount++;
                }
              }
            }

            if (neighborCount > 0) {
              const pixelIdx = idx * 4;
              outputPixels[pixelIdx] = Math.round(rSum / neighborCount);
              outputPixels[pixelIdx + 1] = Math.round(gSum / neighborCount);
              outputPixels[pixelIdx + 2] = Math.round(bSum / neighborCount);
              outputPixels[pixelIdx + 3] = 255; // set fully opaque

              nextMask[idx] = 0; // marked as filled for next pass
              filledThisPass++;
            }
          }
        }
      }

      currentMask.set(nextMask);
      remainingMasked -= filledThisPass;
      pass++;

      if (onProgress) {
        const progress = Math.min(95, Math.round((pass / maxPasses) * 100));
        onProgress(progress);
      }

      // If we made no progress, break out to prevent infinite loop
      if (filledThisPass === 0 && remainingMasked > 0) {
        // Fill remaining masked pixels with a coarse global scan
        fillRemainingCoarsely(outputPixels, currentMask, width, height);
        remainingMasked = 0;
      }

      setTimeout(inpaintTick, 10);
    };

    inpaintTick();
  });
}

function fillRemainingCoarsely(pixels: Uint8ClampedArray, mask: Uint8Array, width: number, height: number) {
  let lastValidR = 128, lastValidG = 128, lastValidB = 128;
  for (let i = 0; i < width * height; i++) {
    const pIdx = i * 4;
    if (mask[i] === 0) {
      lastValidR = pixels[pIdx];
      lastValidG = pixels[pIdx + 1];
      lastValidB = pixels[pIdx + 2];
    } else {
      pixels[pIdx] = lastValidR;
      pixels[pIdx + 1] = lastValidG;
      pixels[pIdx + 2] = lastValidB;
      pixels[pIdx + 3] = 255;
    }
  }
}

function applyBoundarySmoothing(
  pixels: Uint8ClampedArray,
  originalMask: Uint8Array,
  width: number,
  height: number
) {
  const temp = new Uint8ClampedArray(pixels);
  // Perform a 3x3 box blur on pixels that were on the edge of the original mask
  for (let y = 2; y < height - 2; y++) {
    for (let x = 2; x < width - 2; x++) {
      const idx = y * width + x;
      
      // We only smooth pixels that were originally masked
      if (originalMask[idx] === 1) {
        let rSum = 0, gSum = 0, bSum = 0;
        let count = 0;
        
        for (let ny = -1; ny <= 1; ny++) {
          for (let nx = -1; nx <= 1; nx++) {
            const nIdx = (y + ny) * width + (x + nx);
            const pIdx = nIdx * 4;
            rSum += temp[pIdx];
            gSum += temp[pIdx + 1];
            bSum += temp[pIdx + 2];
            count++;
          }
        }
        
        const pIdx = idx * 4;
        pixels[pIdx] = Math.round(rSum / count);
        pixels[pIdx + 1] = Math.round(gSum / count);
        pixels[pIdx + 2] = Math.round(bSum / count);
      }
    }
  }
}
