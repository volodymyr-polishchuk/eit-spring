import { Component, OnInit } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';

import { DataSourceService } from '../../../shared/repository/data-source.service';
import { User } from '../../../shared/models/user';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css'],
  standalone: true,
  imports: [
    MatCardModule,
    MatIconModule,
    MatDividerModule
  ]
})
export class ProfileComponent implements OnInit {
  user: User = {
    name: '',
    login: '',
    description: ''
  };

  constructor(private dataSource: DataSourceService) {}

  ngOnInit(): void {
    const cached = localStorage.getItem('userInfo');
    if (cached) {
      this.user = JSON.parse(cached) as User;
    }

    this.dataSource.getUserInfo().subscribe({
      next: (value) => {
        this.user = value;
        localStorage.setItem('userInfo', JSON.stringify(this.user));
      },
      error: () => {
        // keep cached user if request fails
      }
    });
  }
}
