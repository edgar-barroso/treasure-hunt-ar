import { Item } from '@/domain/entity/Item';
import { Prisma } from '@prisma/client';

export class PrismaItemMapper {
  static toPrisma(item: Item): any {
    const longitude = item.getLongitude();
    const latitude = item.getLatitude();
    
    return {
      id: item.getId(),
      name: item.getName() as string,
      description: item.getDescription() as string,
      point: Prisma.sql`ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)::geography`,
      createdAt: item.getCreatedAt(),
      updatedAt: item.getUpdatedAt(),
      collectedAt: item.getCollectedAt() || null,
      collectedById: item.getCollectedBy() || null,
    };
  }

  static toDomain(item: any): Item {
    // Extract coordinates from PostGIS geography type
    // item.point is a string in GeoJSON format from ST_AsGeoJSON()
    const point = item.point;
    let latitude: number, longitude: number;
    
    if (typeof point === 'string') {
      // Parse GeoJSON format: {"type":"Point","coordinates":[lng,lat]}
      const geoJson = JSON.parse(point);
      longitude = geoJson.coordinates[0];
      latitude = geoJson.coordinates[1];
    } else if (point?.coordinates) {
      // Already parsed GeoJSON object
      longitude = point.coordinates[0];
      latitude = point.coordinates[1];
    } else {
      throw new Error('Invalid geography point format');
    }
    
    return Item.create({
      id: item.id,
      name: item.name,
      description: item.description,
      latitude,
      longitude,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      collectedAt: item.collectedAt || undefined,
      collectedBy: item.collectedById || undefined,
    });
  }
}
