import { Injectable } from '@angular/core';
import { Camera, CameraResultType, CameraSource, Photo } from '@capacitor/camera';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Preferences } from '@capacitor/preferences';

@Injectable({
	providedIn: 'root',
})
export class PhotoService {
	public async takePhoto() {
		const capturedPhoto = await Camera.getPhoto({
			resultType: CameraResultType.Uri,
			source: CameraSource.Camera,
			quality: 100,
		});
		return capturedPhoto;
	}

	public async takeOrUploadPhoto() {
		const capturedPhoto = await Camera.getPhoto({
			resultType: CameraResultType.Uri,
			quality: 100,
		});
		return capturedPhoto;
	}

	public async photoToFile(photo: Photo, fileName: string): Promise<File> {
		const response = await fetch(photo.webPath!);
		const blob = await response.blob();
		return new File([blob], fileName, { type: blob.type });
	}
}
