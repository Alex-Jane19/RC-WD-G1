import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { map, switchMap } from 'rxjs';
import { BlogService } from './blog.service';

@Component({
  selector: 'app-post-details',
  imports: [RouterLink, DatePipe],
  templateUrl: './post-details.html',
  styleUrl: './post-details.css',
})
export class PostDetails {
  private readonly route = inject(ActivatedRoute);
  private readonly blogService = inject(BlogService);

  readonly post = toSignal(
    this.route.paramMap.pipe(
      map(params => Number(params.get('id'))),
      switchMap(id => this.blogService.getPostById(id)),
      map(post => post ?? null)
    )
  );
}