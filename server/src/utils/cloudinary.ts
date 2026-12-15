import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';
import { appConfig } from '../config/appConfig';

cloudinary.config({
  cloud_name: appConfig.CLOUDINARY_CLOUD_NAME as string,
  api_key: appConfig.CLOUDINARY_API_KEY as string,
  api_secret: appConfig.CLOUDINARY_API_SECRET as string,
});

const uploadOnCloudinary = async (localFilePath: string) => {
  try {
    if (!localFilePath) return null;
    // upload file on cloudinary
    const response = await cloudinary.uploader.upload(localFilePath, {
      resource_type: 'auto',
    });
    // file has been uploaded successfully
    if (fs.existsSync(localFilePath)) {
      fs.unlinkSync(localFilePath);
    }
    return response;
  } catch {
    // remove the locally saved temporary file as the upload operation has failed
    if (fs.existsSync(localFilePath)) {
      fs.unlinkSync(localFilePath);
    }
    return null;
  }
};
const deleteAsset = async (publicId: string) => {
  try {
    const response = await cloudinary.uploader.destroy(publicId);
    return response;
  } catch {
    return null;
  }
};

export { uploadOnCloudinary, deleteAsset };
