import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PublicacaoFormulario } from './publicacao-formulario';

describe('PublicacaoFormulario', () => {
  let component: PublicacaoFormulario;
  let fixture: ComponentFixture<PublicacaoFormulario>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PublicacaoFormulario],
    }).compileComponents();

    fixture = TestBed.createComponent(PublicacaoFormulario);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('rejects a selected file that is not an image', () => {
    const file = new File(['not an image'], 'notes.txt', { type: 'text/plain' });
    const input = document.createElement('input');
    input.type = 'file';
    Object.defineProperty(input, 'files', { value: [file] });

    component.onFileSelected({ target: input } as unknown as Event);

    expect(component.mensagem).toBe('Selecione um arquivo de imagem.');
    expect(component.post.image).toEqual([]);
  });
});
