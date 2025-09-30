import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import Swal from 'sweetalert2';
import { UserService, User } from '../Services/user';

@Component({
  selector: 'app-user-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './user-detail.html',
  styleUrl: './user-detail.scss',
})


export class UserDetail implements OnInit {
  loading = false;
  user: User | null = null;
  userId!: string; // ahora string

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('_id'); // ⚠️ ahora string
    if (!idParam) {
      this.router.navigateByUrl('/home');
      return;
    }

    this.userId = idParam;
    this.loading = true;

    // se consulta a la api el usuario otra vez
    this.userService.getUser(this.userId).subscribe({
      next: (u) => this.user = u,
      error: (e) => console.error(e),
      complete: () => this.loading = false
    });
  }

  //Atras
  goBack() {
    this.router.navigateByUrl('/home');
  }

  //Editar
  edit() {
    if (this.user) {
      // navegamos usando _id string
      this.router.navigate(['/updateuser', this.user._id]);
    }
  }

  //Al volver al home desde aqui al eliminar puesto que la api es un mock no vale la pena simular la eliminacion como en el home
  delete() {
    if (!this.user) return;

    Swal.fire({
      title: `¿Eliminar a ${this.user.first_name}?`,
      text: 'Esta acción no se puede deshacer',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then(res => {
      if (!res.isConfirmed) return;
      this.userService.deleteUser(this.userId).subscribe({
        next: () => {
          Swal.fire({ icon: 'success', title: 'Eliminado', timer: 1200, showConfirmButton: false });
          this.router.navigateByUrl('/home');
        },
        error: () => Swal.fire({ icon: 'error', title: 'Error al eliminar' })
      });
    });
  }
}