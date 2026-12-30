import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import axios, { AxiosInstance } from 'axios';
import { Model } from 'mongoose';
import { Pokemon } from '../pokemon/entities/pokemon.entity';
import { PokeResponse } from './interfaces/poke-response.interface';

interface PokemonToInsert {
  name: string;
  num: number;
}

@Injectable()
export class SeedService {
  private readonly axios: AxiosInstance = axios;

  constructor(
    @InjectModel(Pokemon.name)
    private readonly pokemonModel: Model<Pokemon>,
  ) {}

  async executeSeed() {
    await this.pokemonModel.deleteMany();

    const { data } = await this.axios.get<PokeResponse>(
      'https://pokeapi.co/api/v2/pokemon?limit=250',
    );

    const pokemonToInsert: PokemonToInsert[] = [];

    data.results.forEach(({ name, url }) => {
      const segments = url.split('/');
      const num: number = +segments[segments.length - 2];

      pokemonToInsert.push({ name, num });
    });

    await this.pokemonModel.insertMany(pokemonToInsert);

    return 'Seed executed successfully';
  }
}
