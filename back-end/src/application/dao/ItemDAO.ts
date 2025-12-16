export interface ItemDAO {
  findByCoordinate(
    latitude: number,
    longitude: number,
    radiusInMeters: number,
  ): Promise<{ id: string; name: string; description: string, latitude: number, longitude: number}[]>;
  
  findAll(
    page: number,
    pageLength: number,
  ): Promise<{ id: string; name: string; description: string, latitude: number, longitude: number}[]>;
  
  countAll(): Promise<number>;
}