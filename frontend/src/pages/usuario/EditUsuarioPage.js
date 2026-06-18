import './EditUsuarioPage.css'
import { createHeader } from '../../shared/Header.js'
import { logout } from '../../shared/util.js';
import { isAuthenticated } from '../../shared/auth.js';
import { api } from '../../shared/api.js';

const pageName = 'Editar Usuario';

class EditUsuarioPage extends HTMLElement {
    async connectedCallback() {
        if (!isAuthenticated()) {
            document.querySelector('ion-router').push('/login', 'root');
            return;
        }

        const id = this.getIdFromPath();

        this.classList.add('ion-page');
        const cabecalho = createHeader(pageName);
        this.innerHTML = `
            ${cabecalho}
            <ion-content class="ion-padding">
                <form id="form-usuario">
                <ion-list>
                    <ion-item>
                    <ion-input type="text" name="nome" label="Nome Completo" label-placement="floating" required></ion-input>
                    </ion-item>

                    <ion-item>
                    <ion-input type="text" name="usuario" label="Usuário" label-placement="floating" required></ion-input>
                    </ion-item>

                    <ion-item>
                    <ion-input type="password" name="senha" label="Nova Senha" label-placement="floating"></ion-input>
                    </ion-item>

                    <ion-item>
                    <ion-select name="perfil" label="Perfil" label-placement="floating">
                        <ion-select-option value="0">Administrador</ion-select-option>
                        <ion-select-option value="1">Atendente</ion-select-option>
                    </ion-select>
                    </ion-item>
                </ion-list>

                <div class="ion-padding">
                    <ion-button expand="block" type="submit" class="ion-margin-top">
                    <ion-icon name="checkmark-circle" slot="start" style="margin-right: 8px;"></ion-icon>
                    Salvar Usuário
                    </ion-button>
                    <ion-button expand="block" color="danger" id="btn-cancelar">
                    <ion-icon name="close-circle" slot="start" style="margin-right: 8px;"></ion-icon>
                    Cancelar
                    </ion-button>
                </div>
                </form>
            </ion-content>
        `;
        this.querySelector('#logout-btn')
        .addEventListener('click', logout);
        this.querySelector('#btn-cancelar').addEventListener('click', () => window.history.back());

        try {
            const user = await api.get('/usuario/' + id);
            this.querySelector('ion-input[name="nome"]').value = user.nome;
            this.querySelector('ion-input[name="usuario"]').value = user.usuario;
            this.querySelector('ion-select[name="perfil"]').value = String(user.perfil);
        } catch (error) {
            const toast = document.createElement('ion-toast');
            toast.message = 'Erro ao carregar dados do usuário';
            toast.color = 'danger';
            toast.duration = 3000;
            toast.position = 'bottom';
            document.body.appendChild(toast);
            await toast.present();
            return;
        }

        this.querySelector('#form-usuario').addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            const data = {
                nome: formData.get('nome'),
                usuario: formData.get('usuario'),
                perfil: parseInt(formData.get('perfil')),
            };
            const senha = formData.get('senha');
            if (senha) {
                data.senha = senha;
            }
            try {
                await api.patch('/usuario/' + id, data);
                const toast = document.createElement('ion-toast');
                toast.message = 'Usuário atualizado com sucesso!';
                toast.color = 'success';
                toast.duration = 2000;
                toast.position = 'bottom';
                document.body.appendChild(toast);
                await toast.present();
                document.querySelector('ion-router').push('/usuario/list', 'forward');
            } catch (error) {
                const toast = document.createElement('ion-toast');
                toast.message = error.message || 'Erro ao atualizar usuário';
                toast.color = 'danger';
                toast.duration = 3000;
                toast.position = 'bottom';
                document.body.appendChild(toast);
                await toast.present();
            }
        });
    }

    getIdFromPath() {
        const parts = window.location.pathname.split('/');
        return parts[parts.length - 1];
    }
}

customElements.define('edit-usuario-page', EditUsuarioPage);