import type { PhotoDateInfo } from './lib/photo';

export interface LoadedPhoto {
  file: File;
  url: string;
  image: HTMLImageElement;
  width: number;
  height: number;
  size: number;
  date: PhotoDateInfo;
}

export interface CanvasInfo {
  width: number;
  height: number;
}
