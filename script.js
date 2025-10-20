// Global variables
let originalImage = null;
let processedImage = null;
let originalMat = null;
let isOpenCvReady = false;

// Show loading modal until OpenCV.js is ready
const loadingModal = new bootstrap.Modal(document.getElementById('loadingModal'));
loadingModal.show();

// Function called when OpenCV.js is loaded
function onOpenCvReady() {
    console.log('OpenCV.js is ready');
    isOpenCvReady = true;
    loadingModal.hide();
}

// Initialize the application when the DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Image input handling
    const imageInput = document.getElementById('imageInput');
    const originalImageElement = document.getElementById('originalImage');
    const outputCanvas = document.getElementById('outputCanvas');
    const downloadBtn = document.getElementById('downloadBtn');
    
    // Enhancement controls
    const brightnessRange = document.getElementById('brightnessRange');
    const contrastRange = document.getElementById('contrastRange');
    const histogramEqualizationBtn = document.getElementById('histogramEqualization');
    const claheBtn = document.getElementById('clahe');
    const sharpenBtn = document.getElementById('sharpen');
    
    // Noise reduction controls
    const medianBlurBtn = document.getElementById('medianBlur');
    const gaussianBlurBtn = document.getElementById('gaussianBlur');
    const bilateralFilterBtn = document.getElementById('bilateralFilter');
    const kernelSizeRange = document.getElementById('kernelSizeRange');
    const kernelSizeValue = document.getElementById('kernelSizeValue');
    
    // Edge detection controls
    const sobelEdgeBtn = document.getElementById('sobelEdge');
    const cannyEdgeBtn = document.getElementById('cannyEdge');
    const laplacianEdgeBtn = document.getElementById('laplacianEdge');
    const cannyThreshold1 = document.getElementById('cannyThreshold1');
    const cannyThreshold2 = document.getElementById('cannyThreshold2');
    const threshold1Value = document.getElementById('threshold1Value');
    const threshold2Value = document.getElementById('threshold2Value');
    
    // Grayscale conversion controls
    const averageGrayBtn = document.getElementById('averageGray');
    const luminosityGrayBtn = document.getElementById('luminosityGray');
    const desaturationGrayBtn = document.getElementById('desaturationGray');
    const redChannelBtn = document.getElementById('redChannel');
    const greenChannelBtn = document.getElementById('greenChannel');
    const blueChannelBtn = document.getElementById('blueChannel');
    
    // Update kernel size display
    kernelSizeRange.addEventListener('input', function() {
        const size = parseInt(kernelSizeRange.value);
        kernelSizeValue.textContent = `${size} x ${size}`;
    });
    
    // Update Canny threshold displays
    cannyThreshold1.addEventListener('input', function() {
        threshold1Value.textContent = cannyThreshold1.value;
    });
    
    cannyThreshold2.addEventListener('input', function() {
        threshold2Value.textContent = cannyThreshold2.value;
    });
    
    // Handle image upload
    imageInput.addEventListener('change', function(e) {
        if (e.target.files.length === 0) return;
        
        const file = e.target.files[0];
        const reader = new FileReader();
        
        reader.onload = function(event) {
            originalImageElement.src = event.target.result;
            originalImageElement.onload = function() {
                originalImageElement.classList.remove('d-none');
                outputCanvas.classList.remove('d-none');
                downloadBtn.classList.remove('d-none');
                
                // Convert the uploaded image to OpenCV Mat
                originalImage = cv.imread(originalImageElement);
                originalMat = originalImage.clone();
                
                // Display the original image on the canvas
                cv.imshow('outputCanvas', originalImage);
                processedImage = originalImage.clone();
            };
        };
        
        reader.readAsDataURL(file);
    });
    
    // Download processed image
    downloadBtn.addEventListener('click', function() {
        if (!processedImage) return;
        
        const link = document.createElement('a');
        link.download = 'processed-image.png';
        link.href = outputCanvas.toDataURL('image/png');
        link.click();
    });
    
    // Image Enhancement Functions
    
    // Brightness and Contrast adjustment
    function adjustBrightnessContrast() {
        if (!originalMat) return;
        
        const brightness = parseInt(brightnessRange.value);
        const contrast = parseInt(contrastRange.value) / 100 + 1; // Convert to scale factor
        
        // Clone the original image to avoid modifying it
        const src = originalMat.clone();
        const dst = new cv.Mat();
        
        // Apply brightness and contrast adjustments
        src.convertTo(dst, -1, contrast, brightness);
        
        // Display the result
        cv.imshow('outputCanvas', dst);
        
        // Update the processed image
        if (processedImage) processedImage.delete();
        processedImage = dst.clone();
        
        src.delete();
    }
    
    // Histogram Equalization
    function applyHistogramEqualization() {
        if (!originalMat) return;
        
        // Clone the original image to avoid modifying it
        const src = originalMat.clone();
        const dst = new cv.Mat();
        
        // Convert to grayscale if it's a color image
        if (src.channels() === 3) {
            // Convert to YUV color space
            const yuv = new cv.Mat();
            cv.cvtColor(src, yuv, cv.COLOR_RGB2YUV);
            
            // Split the channels
            const channels = new cv.MatVector();
            cv.split(yuv, channels);
            
            // Apply histogram equalization to the Y channel
            cv.equalizeHist(channels.get(0), channels.get(0));
            
            // Merge the channels back
            cv.merge(channels, yuv);
            
            // Convert back to RGB
            cv.cvtColor(yuv, dst, cv.COLOR_YUV2RGB);
            
            // Clean up
            yuv.delete();
            channels.delete();
        } else {
            // For grayscale images
            cv.equalizeHist(src, dst);
        }
        
        // Display the result
        cv.imshow('outputCanvas', dst);
        
        // Update the processed image
        if (processedImage) processedImage.delete();
        processedImage = dst.clone();
        
        src.delete();
    }
    
    // CLAHE (Contrast Limited Adaptive Histogram Equalization)
    function applyCLAHE() {
        if (!originalMat) return;
        
        // Clone the original image to avoid modifying it
        const src = originalMat.clone();
        const dst = new cv.Mat();
        
        // Convert to grayscale if it's a color image
        if (src.channels() === 3) {
            // Convert to Lab color space
            const lab = new cv.Mat();
            cv.cvtColor(src, lab, cv.COLOR_RGB2Lab);
            
            // Split the channels
            const channels = new cv.MatVector();
            cv.split(lab, channels);
            
            // Apply CLAHE to the L channel
            const clahe = new cv.CLAHE(2.0, new cv.Size(8, 8));
            clahe.apply(channels.get(0), channels.get(0));
            
            // Merge the channels back
            cv.merge(channels, lab);
            
            // Convert back to RGB
            cv.cvtColor(lab, dst, cv.COLOR_Lab2RGB);
            
            // Clean up
            lab.delete();
            channels.delete();
        } else {
            // For grayscale images
            const clahe = new cv.CLAHE(2.0, new cv.Size(8, 8));
            clahe.apply(src, dst);
        }
        
        // Display the result
        cv.imshow('outputCanvas', dst);
        
        // Update the processed image
        if (processedImage) processedImage.delete();
        processedImage = dst.clone();
        
        src.delete();
    }
    
    // Sharpen
    function applySharpen() {
        if (!originalMat) return;
        
        // Clone the original image to avoid modifying it
        const src = originalMat.clone();
        const dst = new cv.Mat();
        
        // Create a kernel for sharpening
        const kernel = cv.Mat.ones(3, 3, cv.CV_32F);
        kernel.data32F[0] = -1;  kernel.data32F[1] = -1;  kernel.data32F[2] = -1;
        kernel.data32F[3] = -1;  kernel.data32F[4] = 9;   kernel.data32F[5] = -1;
        kernel.data32F[6] = -1;  kernel.data32F[7] = -1;  kernel.data32F[8] = -1;
        
        // Apply the filter
        cv.filter2D(src, dst, -1, kernel, new cv.Point(-1, -1), 0, cv.BORDER_DEFAULT);
        
        // Display the result
        cv.imshow('outputCanvas', dst);
        
        // Update the processed image
        if (processedImage) processedImage.delete();
        processedImage = dst.clone();
        
        // Clean up
        src.delete();
        kernel.delete();
    }
    
    // Noise Reduction Functions
    
    // Median Blur
    function applyMedianBlur() {
        if (!originalMat) return;
        
        // Clone the original image to avoid modifying it
        const src = originalMat.clone();
        const dst = new cv.Mat();
        
        // Get kernel size (must be odd)
        const ksize = parseInt(kernelSizeRange.value);
        
        // Apply median blur
        cv.medianBlur(src, dst, ksize);
        
        // Display the result
        cv.imshow('outputCanvas', dst);
        
        // Update the processed image
        if (processedImage) processedImage.delete();
        processedImage = dst.clone();
        
        src.delete();
    }
    
    // Gaussian Blur
    function applyGaussianBlur() {
        if (!originalMat) return;
        
        // Clone the original image to avoid modifying it
        const src = originalMat.clone();
        const dst = new cv.Mat();
        
        // Get kernel size (must be odd)
        const ksize = parseInt(kernelSizeRange.value);
        
        // Apply Gaussian blur
        cv.GaussianBlur(src, dst, new cv.Size(ksize, ksize), 0, 0, cv.BORDER_DEFAULT);
        
        // Display the result
        cv.imshow('outputCanvas', dst);
        
        // Update the processed image
        if (processedImage) processedImage.delete();
        processedImage = dst.clone();
        
        src.delete();
    }
    
    // Bilateral Filter
    function applyBilateralFilter() {
        if (!originalMat) return;
        
        // Clone the original image to avoid modifying it
        const src = originalMat.clone();
        const dst = new cv.Mat();
        
        // Get kernel size
        const d = parseInt(kernelSizeRange.value);
        
        // Apply bilateral filter
        cv.bilateralFilter(src, dst, d, d * 2, d / 2, cv.BORDER_DEFAULT);
        
        // Display the result
        cv.imshow('outputCanvas', dst);
        
        // Update the processed image
        if (processedImage) processedImage.delete();
        processedImage = dst.clone();
        
        src.delete();
    }
    
    // Edge Detection Functions
    
    // Sobel Edge Detection
    function applySobelEdge() {
        if (!originalMat) return;
        
        // Clone the original image to avoid modifying it
        const src = originalMat.clone();
        const dst = new cv.Mat();
        const gray = new cv.Mat();
        const gradX = new cv.Mat();
        const gradY = new cv.Mat();
        const absGradX = new cv.Mat();
        const absGradY = new cv.Mat();
        
        // Convert to grayscale
        cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);
        
        // Calculate gradients along X and Y
        cv.Sobel(gray, gradX, cv.CV_16S, 1, 0, 3, 1, 0, cv.BORDER_DEFAULT);
        cv.Sobel(gray, gradY, cv.CV_16S, 0, 1, 3, 1, 0, cv.BORDER_DEFAULT);
        
        // Convert to absolute scale
        cv.convertScaleAbs(gradX, absGradX);
        cv.convertScaleAbs(gradY, absGradY);
        
        // Combine gradients
        cv.addWeighted(absGradX, 0.5, absGradY, 0.5, 0, dst);
        
        // Display the result
        cv.imshow('outputCanvas', dst);
        
        // Update the processed image
        if (processedImage) processedImage.delete();
        processedImage = dst.clone();
        
        // Clean up
        src.delete();
        gray.delete();
        gradX.delete();
        gradY.delete();
        absGradX.delete();
        absGradY.delete();
    }
    
    // Canny Edge Detection
    function applyCannyEdge() {
        if (!originalMat) return;
        
        // Clone the original image to avoid modifying it
        const src = originalMat.clone();
        const dst = new cv.Mat();
        const gray = new cv.Mat();
        const edges = new cv.Mat();
        
        // Convert to grayscale
        cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);
        
        // Get threshold values
        const threshold1 = parseInt(cannyThreshold1.value);
        const threshold2 = parseInt(cannyThreshold2.value);
        
        // Apply Canny edge detector
        cv.Canny(gray, edges, threshold1, threshold2, 3, false);
        
        // Convert back to RGB for display
        cv.cvtColor(edges, dst, cv.COLOR_GRAY2RGBA);
        
        // Display the result
        cv.imshow('outputCanvas', dst);
        
        // Update the processed image
        if (processedImage) processedImage.delete();
        processedImage = dst.clone();
        
        // Clean up
        src.delete();
        gray.delete();
        edges.delete();
    }
    
    // Laplacian Edge Detection
    function applyLaplacianEdge() {
        if (!originalMat) return;
        
        // Clone the original image to avoid modifying it
        const src = originalMat.clone();
        const dst = new cv.Mat();
        const gray = new cv.Mat();
        const laplacian = new cv.Mat();
        
        // Convert to grayscale
        cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);
        
        // Apply Laplacian
        cv.Laplacian(gray, laplacian, cv.CV_16S, 3, 1, 0, cv.BORDER_DEFAULT);
        
        // Convert to absolute scale
        cv.convertScaleAbs(laplacian, dst);
        
        // Display the result
        cv.imshow('outputCanvas', dst);
        
        // Update the processed image
        if (processedImage) processedImage.delete();
        processedImage = dst.clone();
        
        // Clean up
        src.delete();
        gray.delete();
        laplacian.delete();
    }
    
    // Grayscale Conversion Functions
    
    // Average Method
    function applyAverageGray() {
        if (!originalMat) return;
        
        // Clone the original image to avoid modifying it
        const src = originalMat.clone();
        const dst = new cv.Mat();
        
        // Check if the image is already grayscale
        if (src.channels() === 1) {
            src.copyTo(dst);
        } else {
            // Split the channels
            const channels = new cv.MatVector();
            cv.split(src, channels);
            
            // Create a new Mat for the average
            dst.create(src.rows, src.cols, cv.CV_8UC1);
            
            // Calculate average of R, G, B channels
            for (let i = 0; i < src.rows; i++) {
                for (let j = 0; j < src.cols; j++) {
                    const r = channels.get(0).ucharPtr(i, j)[0];
                    const g = channels.get(1).ucharPtr(i, j)[0];
                    const b = channels.get(2).ucharPtr(i, j)[0];
                    
                    // Average method: (R + G + B) / 3
                    const gray = Math.round((r + g + b) / 3);
                    dst.ucharPtr(i, j)[0] = gray;
                }
            }
            
            // Clean up
            channels.delete();
        }
        
        // Convert back to RGBA for display
        const displayMat = new cv.Mat();
        cv.cvtColor(dst, displayMat, cv.COLOR_GRAY2RGBA);
        
        // Display the result
        cv.imshow('outputCanvas', displayMat);
        
        // Update the processed image
        if (processedImage) processedImage.delete();
        processedImage = displayMat.clone();
        
        // Clean up
        src.delete();
        dst.delete();
    }
    
    // Luminosity Method
    function applyLuminosityGray() {
        if (!originalMat) return;
        
        // Clone the original image to avoid modifying it
        const src = originalMat.clone();
        const dst = new cv.Mat();
        
        // Check if the image is already grayscale
        if (src.channels() === 1) {
            src.copyTo(dst);
        } else {
            // Split the channels
            const channels = new cv.MatVector();
            cv.split(src, channels);
            
            // Create a new Mat for the luminosity
            dst.create(src.rows, src.cols, cv.CV_8UC1);
            
            // Calculate weighted average of R, G, B channels
            for (let i = 0; i < src.rows; i++) {
                for (let j = 0; j < src.cols; j++) {
                    const r = channels.get(0).ucharPtr(i, j)[0];
                    const g = channels.get(1).ucharPtr(i, j)[0];
                    const b = channels.get(2).ucharPtr(i, j)[0];
                    
                    // Luminosity method: 0.299*R + 0.587*G + 0.114*B
                    const gray = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
                    dst.ucharPtr(i, j)[0] = gray;
                }
            }
            
            // Clean up
            channels.delete();
        }
        
        // Convert back to RGBA for display
        const displayMat = new cv.Mat();
        cv.cvtColor(dst, displayMat, cv.COLOR_GRAY2RGBA);
        
        // Display the result
        cv.imshow('outputCanvas', displayMat);
        
        // Update the processed image
        if (processedImage) processedImage.delete();
        processedImage = displayMat.clone();
        
        // Clean up
        src.delete();
        dst.delete();
    }
    
    // Desaturation Method
    function applyDesaturationGray() {
        if (!originalMat) return;
        
        // Clone the original image to avoid modifying it
        const src = originalMat.clone();
        const dst = new cv.Mat();
        
        // Check if the image is already grayscale
        if (src.channels() === 1) {
            src.copyTo(dst);
        } else {
            // Split the channels
            const channels = new cv.MatVector();
            cv.split(src, channels);
            
            // Create a new Mat for the desaturation
            dst.create(src.rows, src.cols, cv.CV_8UC1);
            
            // Calculate max and min of R, G, B channels
            for (let i = 0; i < src.rows; i++) {
                for (let j = 0; j < src.cols; j++) {
                    const r = channels.get(0).ucharPtr(i, j)[0];
                    const g = channels.get(1).ucharPtr(i, j)[0];
                    const b = channels.get(2).ucharPtr(i, j)[0];
                    
                    // Desaturation method: (max(R, G, B) + min(R, G, B)) / 2
                    const max = Math.max(r, Math.max(g, b));
                    const min = Math.min(r, Math.min(g, b));
                    const gray = Math.round((max + min) / 2);
                    dst.ucharPtr(i, j)[0] = gray;
                }
            }
            
            // Clean up
            channels.delete();
        }
        
        // Convert back to RGBA for display
        const displayMat = new cv.Mat();
        cv.cvtColor(dst, displayMat, cv.COLOR_GRAY2RGBA);
        
        // Display the result
        cv.imshow('outputCanvas', displayMat);
        
        // Update the processed image
        if (processedImage) processedImage.delete();
        processedImage = displayMat.clone();
        
        // Clean up
        src.delete();
        dst.delete();
    }
    
    // Single Channel Methods
    function applySingleChannel(channelIndex) {
        if (!originalMat) return;
        
        // Clone the original image to avoid modifying it
        const src = originalMat.clone();
        const dst = new cv.Mat();
        
        // Check if the image is already grayscale
        if (src.channels() === 1) {
            src.copyTo(dst);
        } else {
            // Split the channels
            const channels = new cv.MatVector();
            cv.split(src, channels);
            
            // Extract the specified channel
            channels.get(channelIndex).copyTo(dst);
            
            // Clean up
            channels.delete();
        }
        
        // Convert back to RGBA for display
        const displayMat = new cv.Mat();
        cv.cvtColor(dst, displayMat, cv.COLOR_GRAY2RGBA);
        
        // Display the result
        cv.imshow('outputCanvas', displayMat);
        
        // Update the processed image
        if (processedImage) processedImage.delete();
        processedImage = displayMat.clone();
        
        // Clean up
        src.delete();
        dst.delete();
    }
    
    // Event Listeners for Enhancement Controls
    brightnessRange.addEventListener('input', adjustBrightnessContrast);
    contrastRange.addEventListener('input', adjustBrightnessContrast);
    histogramEqualizationBtn.addEventListener('click', applyHistogramEqualization);
    claheBtn.addEventListener('click', applyCLAHE);
    sharpenBtn.addEventListener('click', applySharpen);
    
    // Event Listeners for Noise Reduction Controls
    medianBlurBtn.addEventListener('click', applyMedianBlur);
    gaussianBlurBtn.addEventListener('click', applyGaussianBlur);
    bilateralFilterBtn.addEventListener('click', applyBilateralFilter);
    
    // Event Listeners for Edge Detection Controls
    sobelEdgeBtn.addEventListener('click', applySobelEdge);
    cannyEdgeBtn.addEventListener('click', applyCannyEdge);
    laplacianEdgeBtn.addEventListener('click', applyLaplacianEdge);
    
    // Event Listeners for Grayscale Conversion Controls
    averageGrayBtn.addEventListener('click', applyAverageGray);
    luminosityGrayBtn.addEventListener('click', applyLuminosityGray);
    desaturationGrayBtn.addEventListener('click', applyDesaturationGray);
    redChannelBtn.addEventListener('click', function() { applySingleChannel(0); });
    greenChannelBtn.addEventListener('click', function() { applySingleChannel(1); });
    blueChannelBtn.addEventListener('click', function() { applySingleChannel(2); });
    
    // Clean up when the page is unloaded
    window.addEventListener('beforeunload', function() {
        if (originalImage) originalImage.delete();
        if (originalMat) originalMat.delete();
        if (processedImage) processedImage.delete();
    });
});