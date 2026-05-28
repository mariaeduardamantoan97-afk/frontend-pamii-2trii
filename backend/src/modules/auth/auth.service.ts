import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsuarioService } from '../usuario/usuario.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly usuarioService: UsuarioService,
    private readonly jwtService: JwtService,
  ) {}

  async validateUser(usuario: string, senha: string) {
    const user = await this.usuarioService.findByUsuario(usuario);
    if (user && user.senha === senha) {
      return user;
    }
    return null;
  }

  async login(usuario: string, senha: string) {
    const user = await this.validateUser(usuario, senha);
    if (!user) {
      throw new UnauthorizedException('Usuário ou senha inválidos');
    }

    const payload = {
      sub: user.id,
      usuario: user.usuario,
      perfil: user.perfil,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        nome: user.nome,
        usuario: user.usuario,
        perfil: user.perfil,
      },
    };
  }
}
