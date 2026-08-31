/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface DriveFileInfo {
  id: string;
  name: string;
  mimeType: string;
  createdTime?: string;
  modifiedTime?: string;
  size?: string;
  webViewLink?: string;
}

export interface CourseDatabaseBackupPayload {
  institution: string;
  amie: string;
  system: string;
  exportDate: string;
  creatorEmail: string;
  course: string;
  teacherName: string;
  totalStudents: number;
  students: any[];
  grades?: any[];
  attendanceRecords?: any[];
}

/**
 * Save or update student database file directly to the Creator's Google Drive.
 */
export async function saveDatabaseToDrive(
  accessToken: string,
  fileName: string,
  dataPayload: CourseDatabaseBackupPayload
): Promise<{ success: boolean; file: DriveFileInfo; isUpdate: boolean; message: string }> {
  try {
    const jsonContent = JSON.stringify(dataPayload, null, 2);

    // 1. Check if a file with this name already exists in Google Drive
    const searchUrl = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(
      `name = '${fileName}' and trashed = false`
    )}&fields=files(id,name,mimeType,webViewLink,modifiedTime)&spaces=drive`;

    const searchRes = await fetch(searchUrl, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!searchRes.ok) {
      const err = await searchRes.json();
      throw new Error(err.error?.message || 'Error al consultar Google Drive.');
    }

    const searchData = await searchRes.json();
    const existingFile = searchData.files && searchData.files.length > 0 ? searchData.files[0] : null;

    if (existingFile) {
      // 2. Update existing file content
      const updateUrl = `https://www.googleapis.com/upload/drive/v3/files/${existingFile.id}?uploadType=media`;
      const updateRes = await fetch(updateUrl, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json; charset=UTF-8',
        },
        body: jsonContent,
      });

      if (!updateRes.ok) {
        const err = await updateRes.json();
        throw new Error(err.error?.message || 'Error al actualizar el archivo en Google Drive.');
      }

      const updatedFile = await updateRes.json();
      return {
        success: true,
        file: {
          ...existingFile,
          ...updatedFile,
          modifiedTime: new Date().toISOString(),
        },
        isUpdate: true,
        message: `Base de datos "${fileName}" actualizada exitosamente en Google Drive.`,
      };
    } else {
      // 3. Create a new multipart file in Google Drive
      const metadata = {
        name: fileName,
        mimeType: 'application/json',
        description: `Base de datos oficial de alumnos - ${dataPayload.course} (Colegio Atahualpa). Respaldada por ${dataPayload.teacherName}`,
      };

      const boundary = '-------EduGestionProDriveBoundary' + Date.now();
      const delimiter = `\r\n--${boundary}\r\n`;
      const closeDelim = `\r\n--${boundary}--`;

      const multipartRequestBody =
        delimiter +
        'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
        JSON.stringify(metadata) +
        delimiter +
        'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
        jsonContent +
        closeDelim;

      const createRes = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,webViewLink,createdTime,modifiedTime,size', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': `multipart/related; boundary=${boundary}`,
        },
        body: multipartRequestBody,
      });

      if (!createRes.ok) {
        const err = await createRes.json();
        throw new Error(err.error?.message || 'Error al crear el archivo en Google Drive.');
      }

      const newFile = await createRes.json();
      return {
        success: true,
        file: newFile,
        isUpdate: false,
        message: `Base de datos "${fileName}" guardada exitosamente en Google Drive.`,
      };
    }
  } catch (error: any) {
    console.error('Error en saveDatabaseToDrive:', error);
    throw error;
  }
}

/**
 * List all student database backup files in the user's Google Drive.
 */
export async function listDatabaseBackupsFromDrive(accessToken: string): Promise<DriveFileInfo[]> {
  try {
    const query = `mimeType = 'application/json' and name contains 'BD_' and trashed = false`;
    const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(
      query
    )}&orderBy=modifiedTime desc&fields=files(id,name,mimeType,createdTime,modifiedTime,size,webViewLink)`;

    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error?.message || 'Error al listar respaldos de Google Drive.');
    }

    const data = await res.json();
    return data.files || [];
  } catch (error: any) {
    console.error('Error al listar archivos de Drive:', error);
    throw error;
  }
}

/**
 * Download / Read a database backup JSON file directly from Google Drive.
 */
export async function downloadDatabaseFromDrive(accessToken: string, fileId: string): Promise<any> {
  try {
    const url = `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`;
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!res.ok) {
      throw new Error(`Error al descargar el archivo de Google Drive (${res.status})`);
    }

    return await res.json();
  } catch (error: any) {
    console.error('Error al descargar archivo de Drive:', error);
    throw error;
  }
}
