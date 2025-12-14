import { Component } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonToggleModule } from '@angular/material/button-toggle';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.css'],
  standalone: true,
  imports: [
    MatCardModule,
    MatButtonToggleModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive
  ]
})
export class SettingsComponent {
  constructor(private router: Router) {}

  logout(): void {
    if (confirm('Ви точно бажаєте вийти?')) {
      localStorage.removeItem('token');
      this.router.navigate(['login']).catch((err) => alert(err));
    }
  }
}
