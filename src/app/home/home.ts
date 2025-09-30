import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { UserService, User } from '../Services/user';
import { firstValueFrom } from 'rxjs';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home implements OnInit {
  loading = false;
  users: User[] = [];

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  /* loadUsers() {
    this.loading = true;
    this.userService.getUsers().subscribe({
      next: res => this.users = res.results,
      error: err => console.error(err),
      complete: () => this.loading = false
    });
  }*/


  //Cargar usuario teniendo en cuenta la paginacion
  async loadUsers() {
    this.loading = true;
    try {
      // Conseguimos el numero de paginas
      const first = await firstValueFrom(this.userService.getUsers(1));
      const totalPages = first.total_pages ?? 1;
      let all = [...(first.results ?? [])];

      // Bucle para obtener todas las paginas
      for (let p = 2; p <= totalPages; p++) {
        const page = await firstValueFrom(this.userService.getUsers(p));
        all = all.concat(page.results ?? []);
      }

      this.users = all;
    } catch (err) {
      console.error(err);
    } finally {
      this.loading = false;
    }
  }

 
    
 
deleteUser(u: string) {

  //console.log('deleteUser() recibió:', u); comprobaciones pq es un mockup
  // SweetAlert2 para hacer popup un poco mas amenos
  Swal.fire({
    title: '¿Eliminar usuario?',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Sí, eliminar',
    cancelButtonText: 'Cancelar'
  }).then(res => {
    if (!res.isConfirmed) return;

   // this.userService.deleteUser("asdasd").subscribe({   linea que prueba un id inexistente (comprobaciones pq es un mockup)
    this.userService.deleteUser("asdasd").subscribe({
      next: (resp: any) => {
        if (resp?.error) {
          // Se comprueba que el id esta, 
          // ya que la api, responde un 200 aunq el id no exista,
          // en el JSON de respuesta lo expone ==> error	"El id debe ser correcto"
          Swal.fire({ icon: 'error', title: 'No se pudo eliminar', text: resp.error });
          return;
        }
        //En el caso la api no responda con error por ID
        //Teoricamente esto no seria necesario, ya que los usuarios que se muestran los ha proporcionado la api
        //Tendria sentido si la api no fuera mockup y se borrara un usuario desde otra parte 
        Swal.fire({ icon: 'success', title: 'Eliminado', timer: 1200, showConfirmButton: false });
        this.users = this.users.filter(x => x._id !== u); 
      },
      error: () => {
        Swal.fire({ icon: 'error', title: 'Error al eliminar' });
      }
    });
  });

}}

