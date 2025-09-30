import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import Swal from 'sweetalert2';
import { UserService, User } from '../Services/user';

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './user-form.html',
  styleUrl: './user-form.scss'
})

export class UserForm implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private userService = inject(UserService);

  // Estado
  isEdit = false;
  alphaId: string | null = null; // _id (alfanumérico) en la URL

  loading = false;
  submitting = false;

  // Validacion de formulario
  form = this.fb.group({
    first_name: ['', Validators.required],
    last_name:  ['', Validators.required],
    username:   ['', Validators.required],
    email:      ['', [Validators.required, Validators.email]],
    // Hacer mas pruebas con la expresion regular de la url, para verificar todos los casos
    image:      ['', [Validators.required, Validators.pattern(/^https?:\/\/.+/i)]], 
    password:   [''] 
  });

  //Controlamos si creamos o vamos a modificar un usuario
  async ngOnInit() {
    this.alphaId = this.route.snapshot.paramMap.get('_id'); // string | null
    this.isEdit = this.alphaId !== null && this.alphaId.trim() !== '';


    //Modo crear pass es obligatorio, en la linea 37 se habia quedado sin, los añadimos
    if (!this.isEdit) {
      this.form.controls.password.addValidators([Validators.required, Validators.minLength(6)]);
      this.form.controls.password.updateValueAndValidity();
      return;
    }

    //Continuamos si es editar al  no entrar en el if
    this.loading = true;
    try {
      //el trim aparte espacios, para tener el id como string no null
      const idTrim = this.alphaId!.trim(); // sabemos que isEdit true => no null y no vacío
      let found: User | null = null;

      //Antes se buscaba en el localstorage el usuario, pero mejor consultar la api para tener los datos "actualizados al 100%"
      found = await this.userService.findByAlphaId(idTrim);
      

      //Pop up usuario en caso no estuviese
      if (!found) {
        Swal.fire({ icon: 'error', title: 'Usuario no encontrado' });
        this.router.navigateByUrl('/home');
        return;
      }

      //Si el usuario existe precarga formulario
      this.form.patchValue({
        first_name: found.first_name,
        last_name:  found.last_name,
        username:   found.username,
        email:      found.email,
        image:      found.image
      });

    } catch (e) {
      console.error('Error cargando usuario', e);
      Swal.fire({ icon: 'error', title: 'Error cargando usuario' });
    } finally {
      this.loading = false;
    }
  }

  //Boton de formulario
  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched(); //Para mostrar los errores
      return;
    }

    this.submitting = true;

    // ------- CREAR -------
    if (!this.isEdit) {
      const payload = this.form.value as Partial<User> & { password: string };

      this.userService.createUser(payload).subscribe({
        next: (resp: any) => {
          //Control de error con pop up molon
          if (resp?.error) {
            Swal.fire({ icon: 'error', title: 'No se pudo crear', text: resp.error });
            return;
          }

          // Actualiza localStorage para simular el guardado, 
          const lsArr: any[] = JSON.parse(localStorage.getItem('users') ?? '[]');
          const saved = {
            _id: resp?._id ?? `${Date.now()}_${Math.random().toString(36).slice(2)}`,
            id:  resp?.id ?? Math.floor(100000 + Math.random() * 900000),
            first_name: resp?.first_name ?? payload.first_name ?? '',
            last_name:  resp?.last_name  ?? payload.last_name  ?? '',
            username:   resp?.username   ?? payload.username   ?? '',
            email:      resp?.email      ?? payload.email      ?? '',
            image:      resp?.image      ?? payload.image      ?? ''
          };
          lsArr.unshift(saved);
          localStorage.setItem('users', JSON.stringify(lsArr));

          Swal.fire({ icon: 'success', title: 'Usuario creado', timer: 1200, showConfirmButton: false });

          // Navega al detalle por _id (si lo hay); si no, al home
          const backId = resp?._id ?? saved._id;
          this.router.navigate(backId ? ['/user', backId] : ['/home']);
        },
        error: () => Swal.fire({ icon: 'error', title: 'Error al crear' }),
        complete: () => (this.submitting = false)
      });

      return;
    }

    // Actualizar
    const idTrim = this.alphaId?.trim();
    if (!idTrim) {
      this.submitting = false;
      Swal.fire({ icon: 'error', title: 'Id inválido' });
      return;
    }

    const { password, ...rest } = this.form.value as any;

    this.userService.updateUser(idTrim, rest).subscribe({
      next: (resp: any) => {
        if (resp?.error) {
          Swal.fire({ icon: 'error', title: 'No se pudo actualizar', text: resp.error });
          return;
        }

        // Sincroniza localStorage
        const lsArr: any[] = JSON.parse(localStorage.getItem('users') ?? '[]');
        const idx = lsArr.findIndex((u: User) => u._id === idTrim);
        if (idx !== -1) {
          lsArr[idx] = { ...lsArr[idx], ...rest };
          localStorage.setItem('users', JSON.stringify(lsArr));
        }

        Swal.fire({ icon: 'success', title: 'Usuario actualizado', timer: 1200, showConfirmButton: false });
        this.router.navigate(['/user', idTrim]);
      },
      error: () => Swal.fire({ icon: 'error', title: 'Error al actualizar' }),
      complete: () => (this.submitting = false)
    });
  }
}
