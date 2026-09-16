export interface PickedGoogleFile {
  id: string;
  name: string;
  mimeType: string;
  url: string;
  iconUrl?: string;
  sizeBytes?: number;
  lastEditedUtc?: number;
  description?: string;
  serviceId?: string;
}

declare global {
  interface Window {
    gapi: any;
    google: any;
  }
}

let isGapiLoading = false;
let gapiLoadPromise: Promise<void> | null = null;

/**
 * Ensures Google API client (gapi) and the Google Picker library are loaded in the browser
 */
export const loadGooglePickerScript = (): Promise<void> => {
  if (window.google?.picker) {
    return Promise.resolve();
  }

  if (gapiLoadPromise) {
    return gapiLoadPromise;
  }

  gapiLoadPromise = new Promise((resolve, reject) => {
    const loadPickerModule = () => {
      if (window.gapi) {
        window.gapi.load('picker', {
          callback: () => {
            if (window.google?.picker) {
              resolve();
            } else {
              reject(new Error('Google Picker API failed to initialize after gapi load.'));
            }
          },
          onerror: () => reject(new Error('Failed to load Google Picker library.')),
        });
      } else {
        reject(new Error('window.gapi is not available.'));
      }
    };

    if (window.gapi) {
      loadPickerModule();
    } else {
      const existingScript = document.getElementById('google-api-script');
      if (existingScript) {
        existingScript.addEventListener('load', loadPickerModule);
        existingScript.addEventListener('error', () => reject(new Error('Failed to load gapi script.')));
      } else {
        const script = document.createElement('script');
        script.id = 'google-api-script';
        script.src = 'https://apis.google.com/js/api.js';
        script.async = true;
        script.defer = true;
        script.onload = loadPickerModule;
        script.onerror = () => reject(new Error('Could not load Google API script (api.js).'));
        document.body.appendChild(script);
      }
    }
  });

  return gapiLoadPromise;
};

export interface OpenPickerOptions {
  accessToken: string;
  title?: string;
  allowMultiSelect?: boolean;
  mimeTypeFilter?: string;
  viewMode?: 'docs' | 'all' | 'images' | 'spreadsheets';
}

/**
 * Open the Google Picker widget
 */
export const openGoogleDrivePicker = async ({
  accessToken,
  title = 'Select Google Drive File for HOLLOW9',
  allowMultiSelect = false,
  viewMode = 'all',
}: OpenPickerOptions): Promise<PickedGoogleFile[]> => {
  if (!accessToken) {
    throw new Error('OAuth access token is required to launch Google Picker.');
  }

  await loadGooglePickerScript();

  if (!window.google?.picker) {
    throw new Error('Google Picker library is not ready.');
  }

  // Robust origin calculation for iframes and preview environments
  const pickerOrigin =
    window.location.ancestorOrigins && window.location.ancestorOrigins.length > 0
      ? window.location.ancestorOrigins[window.location.ancestorOrigins.length - 1]
      : window.location.origin;

  return new Promise((resolve, reject) => {
    try {
      const googlePicker = window.google.picker;
      const builder = new googlePicker.PickerBuilder()
        .setOAuthToken(accessToken)
        .setOrigin(pickerOrigin)
        .setTitle(title);

      if (allowMultiSelect) {
        builder.enableFeature(googlePicker.Feature.MULTISELECT_ENABLED);
      }

      // Configure views based on viewMode
      if (viewMode === 'docs') {
        const docsView = new googlePicker.DocsView(googlePicker.ViewId.DOCUMENTS);
        builder.addView(docsView);
      } else if (viewMode === 'spreadsheets') {
        const sheetsView = new googlePicker.DocsView(googlePicker.ViewId.SPREADSHEETS);
        builder.addView(sheetsView);
      } else if (viewMode === 'images') {
        const imagesView = new googlePicker.DocsView(googlePicker.ViewId.DOCS_IMAGES);
        builder.addView(imagesView);
      } else {
        // 'all' files view with folders
        const allFilesView = new googlePicker.DocsView()
          .setIncludeFolders(true)
          .setSelectFolderEnabled(false);
        builder.addView(allFilesView);
        builder.addView(googlePicker.ViewId.DOCUMENTS);
      }

      builder.setCallback((data: any) => {
        if (data.action === googlePicker.Action.PICKED) {
          const docs = data[googlePicker.Response.DOCUMENTS] || data.docs || [];
          const files: PickedGoogleFile[] = docs.map((doc: any) => ({
            id: doc[googlePicker.Document.ID] || doc.id,
            name: doc[googlePicker.Document.NAME] || doc.name,
            mimeType: doc[googlePicker.Document.MIME_TYPE] || doc.mimeType || 'application/octet-stream',
            url: doc[googlePicker.Document.URL] || doc.url,
            iconUrl: doc[googlePicker.Document.ICON_URL] || doc.iconUrl,
            sizeBytes: doc[googlePicker.Document.SIZE_BYTES] || doc.sizeBytes,
            lastEditedUtc: doc[googlePicker.Document.LAST_EDITED_UTC] || doc.lastEditedUtc,
            description: doc[googlePicker.Document.DESCRIPTION] || doc.description,
            serviceId: doc[googlePicker.Document.SERVICE_ID] || doc.serviceId,
          }));
          resolve(files);
        } else if (data.action === googlePicker.Action.CANCEL) {
          resolve([]); // User closed the dialog without selecting
        }
      });

      const pickerInstance = builder.build();
      pickerInstance.setVisible(true);
    } catch (err) {
      console.error('[Google Picker] Failed to build or display picker:', err);
      reject(err);
    }
  });
};
