const MIN_FACE_LUMINANCE = 35;
const MAX_FACE_LUMINANCE = 230;
const MAX_DARK_PIXEL_RATIO = 0.45;
const MAX_BRIGHT_PIXEL_RATIO = 0.18;
const MAX_QUADRANT_DIFFERENCE = 55;

export function assessLighting(imageData) {
  const { data, width, height } = imageData;
  const quadrantLuminance = [0, 0, 0, 0];
  const quadrantCounts = [0, 0, 0, 0];
  let totalLuminance = 0;
  let darkPixels = 0;
  let brightPixels = 0;
  let pixelCount = 0;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const pixelIndex = (y * width + x) * 4;
      const luminance =
        data[pixelIndex] * 0.2126 +
        data[pixelIndex + 1] * 0.7152 +
        data[pixelIndex + 2] * 0.0722;
      const quadrant = (y >= height / 2 ? 2 : 0) + (x >= width / 2 ? 1 : 0);

      totalLuminance += luminance;
      quadrantLuminance[quadrant] += luminance;
      quadrantCounts[quadrant] += 1;
      if (luminance < 20) darkPixels += 1;
      if (luminance > 245) brightPixels += 1;
      pixelCount += 1;
    }
  }

  if (pixelCount === 0) {
    return { valid: false, issue: "unavailable" };
  }

  const averageLuminance = totalLuminance / pixelCount;
  const darkPixelRatio = darkPixels / pixelCount;
  const brightPixelRatio = brightPixels / pixelCount;
  const quadrantAverages = quadrantLuminance.map(
    (total, index) => total / quadrantCounts[index]
  );
  const quadrantDifference =
    Math.max(...quadrantAverages) - Math.min(...quadrantAverages);

  let issue = "";
  if (averageLuminance < MIN_FACE_LUMINANCE || darkPixelRatio > MAX_DARK_PIXEL_RATIO) {
    issue = "too-dark";
  } else if (
    averageLuminance > MAX_FACE_LUMINANCE ||
    brightPixelRatio > MAX_BRIGHT_PIXEL_RATIO
  ) {
    issue = "too-bright";
  } else if (quadrantDifference > MAX_QUADRANT_DIFFERENCE) {
    issue = "uneven";
  }

  return {
    valid: !issue,
    issue,
    averageLuminance,
    darkPixelRatio,
    brightPixelRatio,
    quadrantDifference,
  };
}

export function getLightingMessage(issue) {
  switch (issue) {
    case "too-dark":
      return "Cahaya kurang; tambahkan cahaya dari depan lalu tunggu kamera menyesuaikan.";
    case "too-bright":
      return "Cahaya terlalu kuat; jauhi sinar langsung dan kurangi pantulan.";
    case "uneven":
      return "Cahaya belum merata; hadap sumber cahaya dan hindari bayangan.";
    case "unavailable":
      return "Kualitas cahaya belum dapat diperiksa; atur ulang posisi wajah.";
    default:
      return "";
  }
}
