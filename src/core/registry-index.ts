// A human-facing index of mounted resources, surfaced at GET /.
// CRUD resources register themselves automatically; custom resources push here.

export interface IResourceInfo {
  name: string;
  path: string;
  kind: 'crud' | 'custom';
}

export const resourceIndex: IResourceInfo[] = [];
