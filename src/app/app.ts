import { Component, OnInit, signal, inject } from '@angular/core';
import { RouterOutlet, RouterLink, Router, NavigationEnd, ActivatedRoute } from '@angular/router';
import { ThemeToggleDirective } from '../directives/theme-toggle.directive';
import { filter } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';
import { GlobalStateService } from '../services/global-state.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, ThemeToggleDirective],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  protected readonly title = signal('iti-angular-demo');
  hideNavbar = signal(false);
  globalState = inject(GlobalStateService);

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    public authService: AuthService
  ) {}

  ngOnInit() {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        // Walk down the route tree to find the deepest activated child route
        let route = this.activatedRoute;
        while (route.firstChild) {
          route = route.firstChild;
        }
        const hideNavbar = route.snapshot.data?.['hideNavbar'] === true;
        this.hideNavbar.set(hideNavbar);
      });
  }
}
