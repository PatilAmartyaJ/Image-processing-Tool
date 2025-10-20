# Image Processing Web Application

## Overview
This web application provides a user-friendly interface for applying various image processing techniques to uploaded images. The application is built using HTML, CSS, JavaScript, and OpenCV.js, allowing users to perform complex image processing operations directly in their web browser without requiring any server-side processing.

## Features

### 1. Image Enhancement
- **Histogram Equalization**: Improves contrast by redistributing intensity values
- **CLAHE (Contrast Limited Adaptive Histogram Equalization)**: Enhances local contrast
- **Brightness/Contrast Adjustment**: Manual control over image brightness and contrast
- **Sharpening**: Enhances edges and details in the image

### 2. Noise Reduction
- **Median Filter**: Effective for removing salt-and-pepper noise while preserving edges
- **Gaussian Blur**: Reduces Gaussian noise by applying a Gaussian function
- **Bilateral Filter**: Reduces noise while preserving edges by considering both spatial proximity and color similarity

### 3. Edge Detection
- **Sobel Operator**: Calculates the gradient of image intensity to highlight edges
- **Canny Edge Detector**: Multi-stage algorithm for detecting edges with customizable thresholds
- **Laplacian Operator**: Second derivative-based edge detection

### 4. Grayscale Conversion
- **Average Method**: Simple averaging of RGB channels (R+G+B)/3
- **Luminosity Method**: Weighted average considering human perception (0.299R + 0.587G + 0.114B)
- **Desaturation**: (max(R,G,B) + min(R,G,B))/2
- **Single Channel Extraction**: View individual Red, Green, or Blue channels

## Technologies Used
- **HTML5/CSS3**: For structure and styling
- **JavaScript**: For client-side logic
- **Bootstrap 5**: For responsive design and UI components
- **OpenCV.js**: JavaScript port of the OpenCV library for image processing

## How to Use

1. **Open the application** in a web browser by opening the `index.html` file
2. **Upload an image** using the file input in the top left section
3. **Select a processing tab** (Enhancement, Noise Reduction, Edge Detection, or Grayscale)
4. **Apply the desired effect** by clicking on the corresponding button or adjusting sliders
5. **Download the processed image** using the download button below the output image

## Implementation Details

### Image Processing Workflow
1. The user uploads an image which is displayed in the original image container
2. The image is converted to an OpenCV Mat object for processing
3. When a processing option is selected, the corresponding function is applied to the image
4. The processed image is displayed in the output canvas
5. The user can download the processed image or apply additional processing

### Key Components
- **OpenCV.js**: Provides the core image processing functionality
- **Canvas API**: Used to display and manipulate images
- **File API**: Handles image upload and download
- **Bootstrap Components**: Provides responsive UI elements like tabs, buttons, and sliders

## Browser Compatibility
This application works best in modern browsers that support HTML5, JavaScript ES6, and the Canvas API, including:
- Google Chrome (recommended)
- Mozilla Firefox
- Microsoft Edge
- Safari

## Limitations
- Processing large images may be slow or cause performance issues in the browser
- Some advanced OpenCV features may not be available in the JavaScript port
- The application requires a modern browser with JavaScript enabled

## Future Enhancements
- Add more advanced image processing techniques
- Implement batch processing for multiple images
- Add image comparison slider to compare before/after results
- Support for webcam input for real-time processing
- Add undo/redo functionality