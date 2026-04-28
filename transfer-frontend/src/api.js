import axios from "axios";

const API = axios.create({
  baseURL: "/api",
});

const getErrorFromBlob = async (blob) => {
  const text = await blob.text();

  try {
    return JSON.parse(text);
  } catch {
    return { error: text || "Download failed" };
  }
};

const getFileNameFromDisposition = (disposition, code) => {
  if (!disposition) {
    return `download-${code}`;
  }

  const utf8Match = disposition.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf8Match?.[1]) {
    return decodeURIComponent(utf8Match[1]);
  }

  const fileNameMatch = disposition.match(/filename="?([^"]+)"?/i);
  if (fileNameMatch?.[1]) {
    return fileNameMatch[1];
  }

  return `download-${code}`;
};

export const uploadFile = async (formData) => {
  try {
    const response = await API.post("/upload", formData);

    return response.data;
  } catch (error) {
    console.error("Upload error:", error);
    throw error.response?.data || { error: "Upload failed" };
  }
};

export const downloadByCode = async (code) => {
  try {
    const response = await API.get(`/download/${code}`, {
      responseType: "blob",
    });

    return {
      fileName: getFileNameFromDisposition(
        response.headers["content-disposition"],
        code
      ),
      downloadUrl: window.URL.createObjectURL(response.data),
    };
  } catch (error) {
    console.error("Download error:", error);

    if (error.response?.data instanceof Blob) {
      throw await getErrorFromBlob(error.response.data);
    }

    throw error.response?.data || { error: "Download failed" };
  }
};
