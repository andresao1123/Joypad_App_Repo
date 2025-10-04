import B2 from "backblaze-b2";
import dotenv from "dotenv";
dotenv.config();

const b2 = new B2({
  applicationKeyId: process.env.B2_KEY_ID!,
  applicationKey: process.env.B2_APP_KEY!,
});

export async function uploadImageToB2(
  file: Express.Multer.File
): Promise<string> {
  await b2.authorize();

  const { data: uploadUrlData } = await b2.getUploadUrl({
    bucketId: process.env.B2_BUCKET_ID!,
  });

  const fileName = `${Date.now()}-${file.originalname}`;

  await b2.uploadFile({
    uploadUrl: uploadUrlData.uploadUrl,
    uploadAuthToken: uploadUrlData.authorizationToken,
    fileName,
    data: file.buffer || Buffer.from(file.path),
  });

  return fileName;
}

export async function deleteImageFromB2(fileName: string): Promise<void> {
  try {
    await b2.authorize();

    const { data: fileData } = await b2.listFileNames({
      bucketId: process.env.B2_BUCKET_ID!,
      startFileName: fileName,
      maxFileCount: 1,
      prefix: "",
      delimiter: "",
    });

    if (!fileData.files || fileData.files.length === 0) {
      throw new Error("File not found in B2 bucket");
    }

    await b2.deleteFileVersion({
      fileId: fileData.files[0].fileId,
      fileName,
    });

    console.log(`File ${fileName} deleted from B2`);
  } catch (error) {
    console.error("Error deleting file from B2:", error);
    throw error;
  }
}

export async function getSignedUrl(
  fileName: string,
  validSeconds = 3600
): Promise<string> {
  const authResponse = await b2.authorize();
  const { data } = await b2.getDownloadAuthorization({
    bucketId: process.env.B2_BUCKET_ID!,
    fileNamePrefix: fileName,
    validDurationInSeconds: validSeconds,
  });

  const downloadUrl = authResponse.data.downloadUrl;

  return `${downloadUrl}/file/${process.env.B2_BUCKET_NAME}/${encodeURIComponent(fileName)}?Authorization=${data.authorizationToken}`;

}
