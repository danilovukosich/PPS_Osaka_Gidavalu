import { CommonModule } from "@angular/common";
import { Component } from "@angular/core";
import { Observable } from "rxjs";
import { SpinnerService } from "src/app/services/spinner-service";

@Component({
	selector: "app-spinner",
	templateUrl: "./spinner.component.html",
	styleUrls: ["./spinner.component.scss"],
	imports: [CommonModule],
})
export class SpinnerComponent {
	isLoading$: Observable<boolean>;

	constructor(private spinnerService: SpinnerService) {
		this.isLoading$ = this.spinnerService.loading$;
	}
}
