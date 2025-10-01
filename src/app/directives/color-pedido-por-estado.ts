import { Directive, ElementRef, Input, OnChanges, Renderer2, SimpleChanges } from '@angular/core';
import { EEstadoPedido } from '../enums/EEstadoPedido';

@Directive({
	selector: '[appColorPedidoPorEstado]',
})
export class ColorPedidoPorEstado implements OnChanges {
	@Input('appColorPedidoPorEstado') estadoPedido!: EEstadoPedido;

	constructor(private el: ElementRef, private renderer: Renderer2) {}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes['estadoPedido']) {
			this.aplicarColor();
		}
	}

	private aplicarColor(): void {
		let color = '';

		switch (this.estadoPedido) {
			case EEstadoPedido.Pendiente:
				color = '#FFF3CD';
				break;
			case EEstadoPedido.PendienteEntrega:
				color = '#CCE5FF';
				break;
			case EEstadoPedido.CuentaSolicitada:
				color = '#FFD6A5';
				break;
			case EEstadoPedido.PagoPendienteAprobacion:
				color = '#D4EDDA';
				break;
			default:
				color = '#F8F9FA';
				break;
		}

		this.renderer.setStyle(this.el.nativeElement, 'background-color', color);
		this.renderer.setStyle(this.el.nativeElement, 'transition', 'background-color 0.3s ease');
	}
}
