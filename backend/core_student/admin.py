# /home/omega/APP/backend/core_student/admin.py
from django.contrib import admin
from .models import Aluno, Disciplina, Nota


@admin.register(Aluno)
class AlunoAdmin(admin.ModelAdmin):
    # Colunas que aparecerão na tabela de listagem
    list_display = ("ra", "nome", "situacao")
    # Barra de pesquisa inteligente por Nome ou RA
    search_fields = ("nome", "ra")
    # Filtro lateral rápido por situação (Ativo, Retido, etc)
    list_filter = ("situacao",)
    ordering = ("nome",)


@admin.register(Disciplina)
class DisciplinaAdmin(admin.ModelAdmin):
    list_display = ("id", "nome")
    search_fields = ("nome",)


@admin.register(Nota)
class NotaAdmin(admin.ModelAdmin):
    list_display = ("aluno", "disciplina", "media")
    search_fields = ("aluno__nome", "aluno__ra", "disciplina__nome")
    # Filtro lateral combinado
    list_filter = ("disciplina", "media")
