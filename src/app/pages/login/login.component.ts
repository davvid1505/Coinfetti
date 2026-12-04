import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  imports: [RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent {
  powrot = input<string>();

  protected auth = inject(AuthService);
  protected accounts = [
    {
      username: 'admin1',
      role: 'admin',
    },
    {
      username: 'user1',
      role: 'user',
    },
    {
      username: 'user2',
      role: 'user',
    },
  ];

  protected signInAs(username: string) {
    this.auth.signInAs(username, this.powrot());
  }
}
