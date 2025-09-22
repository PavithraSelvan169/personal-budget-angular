import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable, of, tap } from 'rxjs';

export interface BudgetItem {
  title: string;
  budget: number;
}


@Injectable({
  providedIn: 'root'
})

export class DataService {

  // implementing caching
  private myBudget: BudgetItem[] | null = null;

  constructor(private http: HttpClient) { }


  // Fetch budget from server only once.
  // Returns cached data whenever available.

  fetchBudget(): Observable<BudgetItem[]> {
    if (this.myBudget) {
      return of(this.myBudget); // return cached array
    } else {
      return this.http.get<{ myBudget: BudgetItem[] }>('http://localhost:3000/budget')
        .pipe(
          map(res => res.myBudget),       // extract the array
          tap(budget => this.myBudget = budget) // cache it
        );
    }
  }
}
