class Api::V1::ShortcutsController < ApplicationController
  before_action :authenticate_user!
  before_action :set_shortcut, only: [:destroy]

  def index
    render json: current_user.shortcuts.includes(:note), include: :note
  end

  def create
    # Allow only one shortcut per note per user
    existing = current_user.shortcuts.find_by(note_id: shortcut_params[:note_id])
    if existing
      render json: { error: 'Shortcut already exists for this note.' }, status: :unprocessable_entity
      return
    end

    @shortcut = current_user.shortcuts.build(shortcut_params)
    if @shortcut.save
      render json: @shortcut, status: :created
    else
      render json: { errors: @shortcut.errors.full_messages }, status: :unprocessable_entity
    end
  end

  def destroy
    @shortcut.destroy
    head :no_content
  end

  private

  def set_shortcut
    @shortcut = current_user.shortcuts.find(params[:id])
  rescue ActiveRecord::RecordNotFound
    render json: { error: 'Shortcut not found' }, status: :not_found
  end

  def shortcut_params
    params.require(:shortcut).permit(:note_id)
  end
end
