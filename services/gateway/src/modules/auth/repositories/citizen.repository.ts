import type {
  Citizen,
  CreateCitizenInput,
} from '../entities/citizen.entity.js';

export interface CitizenRepository {
  findByEmail(email: string): Promise<Citizen | null>;

  create(input: CreateCitizenInput): Promise<Citizen>;
}
