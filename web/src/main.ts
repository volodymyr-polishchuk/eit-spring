import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';

import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';
import { HttpErrorInterceptor } from './app/components/shared/interceptors/error-interceptor.service';
import { JwtInterceptorService } from './app/components/shared/interceptors/jwt-interceptor.service';

bootstrapApplication(AppComponent, {
  providers: [
    provideRouter(routes),
    provideHttpClient(withInterceptorsFromDi()),
    provideAnimations(),
    HttpErrorInterceptor,
    JwtInterceptorService,
  ]
}).catch(err => console.error(err));
