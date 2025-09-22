import { Component, AfterViewInit, Inject, PLATFORM_ID } from '@angular/core';
import { Article } from '../article/article';
import { HttpClient } from '@angular/common/http';
import { Chart, registerables } from 'chart.js';
import { isPlatformBrowser } from '@angular/common';
import * as d3 from 'd3';
import { Breadcrumbs } from '../breadcrumbs/breadcrumbs';
import { DataService, BudgetItem } from '../data'

@Component({
  selector: 'pb-homepage',
  imports: [Article, Breadcrumbs],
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

budgetData: BudgetItem[] = [];
  constructor(private http: HttpClient
    , private dataService: DataService
    , @Inject(PLATFORM_ID) private platformId: Object) {
    Chart.register(...registerables);
  }

  ngAfterViewInit(): void {

    // this.http.get('http://localhost:3000/budget')
    //   .subscribe((res: any) => {

    //     for (var i = 0; i < res.myBudget.length; i++) {
    //       this.dataSource.datasets[0].data[i] = res.myBudget[i].budget;
    //       this.dataSource.labels[i] = res.myBudget[i].title;
    //     }

    //     //Without this, the console is showing a lot of errors mainly saying "document is not recognized."
    //     if (isPlatformBrowser(this.platformId)) {
    //       this.createChart();
    //     }
    //   });



      this.dataService.fetchBudget().subscribe((mybudget: any) => {

// debugger;
       for (var i = 0; i < mybudget.length; i++) {
          this.dataSource.datasets[0].data[i] = mybudget[i].budget;
          this.dataSource.labels[i] = mybudget[i].title;
        }

        //Without this, the console is showing a lot of errors mainly saying "document is not recognized."
        if (isPlatformBrowser(this.platformId)) {
          this.createChart();
        }
      });

    // debugger;
    //D3 JS chart
    if (isPlatformBrowser(this.platformId)) {

      const svg = d3.select('#d3-chart-container')
        .append('svg')
        .attr('width', 340)
        .attr('height', 340)
        .append('g');

      svg.append('g').attr('class', 'slices');
      svg.append('g').attr('class', 'labels');
      svg.append('g').attr('class', 'lines');

      const width = 800,
        height = 400,
        radius = Math.min(width, height) / 2;

      const pie = d3.pie<any>()
        .sort(null)
        .value(d => d.value);

      const arc = d3.arc<any>()
        .outerRadius(radius * 0.8)
        .innerRadius(radius * 0.4);

      const outerArc = d3.arc<any>()
        .innerRadius(radius * 0.9)
        .outerRadius(radius * 0.9);

      svg.attr('transform', `translate(${width / 2},${height / 2})`);

      const key = (d: any) => d.data.label;

      const color = d3.scaleOrdinal<string>()
        .domain(['Lorem ipsum', 'dolor sit', 'amet', 'consectetur'])
        .range(['#98abc5', '#0c0c0fff', '#7b6888', '#6b486b']);


      // this.http.get('http://localhost:3000/budget')
      //   .subscribe((res: any) => {

      //     const data = res.myBudget.map((item: any) => ({
      //       label: item.title,
      //       value: item.budget,
      //     }));

        this.dataService.fetchBudget().subscribe((myBudget: any) => {

          const data = myBudget.map((item: any) => ({
            label: item.title,
            value: item.budget,
          }));


          this.drawChart(svg, pie, arc, outerArc, color, key, radius, data);

        });



    }


  }

  createChart() {

    const ctx = (document.getElementById('myChart') as HTMLCanvasElement).getContext('2d')!;
    // const ctx = document.getElementById('myChart') as HTMLCanvasElement;
    var myPieChart = new Chart(ctx, {
      type: 'pie',
      data: this.dataSource
    });
  }


  drawChart(
  svg: any,
  pie: d3.Pie<any, any>,
  arc: d3.Arc<any, d3.PieArcDatum<any>>,
  outerArc: d3.Arc<any, d3.PieArcDatum<any>>,
  color: any,
  key: (d: any) => string,
  radius: number,
  data: any[]
) {
  // --- PIE SLICES ---
  const slices = svg.select('.slices').selectAll('path.slice')
    .data(pie(data), key);

  slices.enter()
    .append('path')
    .attr('class', 'slice')
    .style('fill', (d: any) => color(d.data.label))
    .merge(slices)
    .transition()
    .duration(1000)
    .attrTween('d', function (this:any, d: any) {
      // initialize _current as a copy to avoid mutation issues
      this._current = this._current || { ...d };
      const interpolate = d3.interpolate(this._current, d);
      this._current = interpolate(1);
      return (t: number) => arc(interpolate(t))!;
    });

  slices.exit().remove();

  // --- TEXT LABELS ---
  const texts = svg.select('.labels').selectAll('text')
    .data(pie(data), key);

  texts.enter()
    .append('text')
    .attr('dy', '.35em')
    .text((d: any) => d.data.label)
    .merge(texts)
    .transition()
    .duration(1000)
    .attrTween('transform', function (this:any, d: any) {
      this._current = this._current || { ...d };
      const interpolate = d3.interpolate(this._current, d);
      this._current = interpolate(1);

      const midAngle = (d: any) => d.startAngle + (d.endAngle - d.startAngle) / 2;

      return (t: number) => {
        const d2 = interpolate(t);
        const pos = outerArc.centroid(d2);
        pos[0] = radius * (midAngle(d2) < Math.PI ? 1 : -1);
        return `translate(${pos})`;
      };
    })
    .styleTween('text-anchor', function (this:any, d: any) {
      this._current = this._current || { ...d };
      const interpolate = d3.interpolate(this._current, d);
      this._current = interpolate(1);

      const midAngle = (d: any) => d.startAngle + (d.endAngle - d.startAngle) / 2;

      return (t: number) => {
        const d2 = interpolate(t);
        return midAngle(d2) < Math.PI ? 'start' : 'end';
      };
    });

  texts.exit().remove();

  // --- POLYLINES ---
  const polylines = svg.select('.lines').selectAll('polyline')
    .data(pie(data), key);

  polylines.enter()
    .append('polyline')
    .merge(polylines)
    .transition()
    .duration(1000)
    .attrTween('points', function (this:any, d: any) {
      this._current = this._current || { ...d };
      const interpolate = d3.interpolate(this._current, d);
      this._current = interpolate(1);

      const midAngle = (d: any) => d.startAngle + (d.endAngle - d.startAngle) / 2;

      return (t: number) => {
        const d2 = interpolate(t);
        const pos = outerArc.centroid(d2);
        pos[0] = radius * 0.95 * (midAngle(d2) < Math.PI ? 1 : -1);

        // join points into a string for polyline
        const points = [arc.centroid(d2), outerArc.centroid(d2), pos]
          .map(p => p.join(','))
          .join(' ');
        return points;
      };
    });

  polylines.exit().remove();
}

}
