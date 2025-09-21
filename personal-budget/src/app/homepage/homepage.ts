import { Component, AfterViewInit, Inject, PLATFORM_ID } from '@angular/core';
import { Article } from '../article/article';
import { HttpClient } from '@angular/common/http';
import { Chart, registerables } from 'chart.js';
import { isPlatformBrowser } from '@angular/common';



@Component({
  selector: 'pb-homepage',
  imports: [Article],
  templateUrl: './homepage.html',
  styleUrls: ['./homepage.scss']
})

export class Homepage implements AfterViewInit {

  public dataSource = {
    datasets: [
      {
        data: [] as number[],
        backgroundColor: [
          '#ffcd56', // yellow
          '#ff6384', // pink/red
          '#36a2eb', // blue
          '#fd6b19', // orange
          '#4bc0c0', // teal (instead of light cyan)
          '#9966ff', // purple (instead of light blue)
          '#2ecc71', // green (instead of honeydew)
          '#20b2aa', // teal/sea green (instead of mint)
          '#ff7f7f', // salmon/red (instead of misty rose)
          '#c71585', // violet/purple (instead of lavender blush)
          '#d2691e'  // chocolate/brown (instead of linen)
        ]
      }
    ],
    labels: [] as string[]
  };


  constructor(private http: HttpClient, @Inject(PLATFORM_ID) private platformId: Object) {
    Chart.register(...registerables);
  }

  ngAfterViewInit(): void {

    this.http.get('http://localhost:3000/budget')
      .subscribe((res: any) => {

        for (var i = 0; i < res.myBudget.length; i++) {
          this.dataSource.datasets[0].data[i] = res.myBudget[i].budget;
          this.dataSource.labels[i] = res.myBudget[i].title;
        }

        //Without this, the console is showing a lot of errors mainly saying "document is not recognized."
        if (isPlatformBrowser(this.platformId)) {
          this.createChart();
        }


      });
  }

  createChart() {

    const ctx = (document.getElementById('myChart') as HTMLCanvasElement).getContext('2d')!;
    // const ctx = document.getElementById('myChart') as HTMLCanvasElement;
    var myPieChart = new Chart(ctx, {
      type: 'pie',
      data: this.dataSource
    });
  }

}
