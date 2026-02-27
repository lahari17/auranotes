class Api::V1::NotesController < ApplicationController
  before_action :authenticate_user!
  before_action :set_note, only: [:show, :update, :destroy]

  def index
    # Allow filtering by notebook_id or tag_id
    notes = current_user.notes

    if params[:notebook_id].present?
      notes = notes.where(notebook_id: params[:notebook_id])
    end

    if params[:tag_id].present?
      notes = notes.joins(:tags).where(tags: { id: params[:tag_id] })
    end

    if params[:q].present?
      notes = notes.where("title ILIKE ? OR content ILIKE ?", "%#{params[:q]}%", "%#{params[:q]}%")
    end

    render json: notes.includes(:tags)
  end

  def show
    render json: @note, include: [:tags, :notebook]
  end

  def create
    @note = current_user.notes.build(note_params)
    if @note.save
      handle_tags
      render json: @note, include: [:tags], status: :created
    else
      render json: { errors: @note.errors.full_messages }, status: :unprocessable_entity
    end
  end

  def update
    if @note.update(note_params)
      handle_tags
      render json: @note, include: [:tags]
    else
      render json: { errors: @note.errors.full_messages }, status: :unprocessable_entity
    end
  end

  def destroy
    @note.destroy
    head :no_content
  end

  private

  def set_note
    @note = current_user.notes.find(params[:id])
  rescue ActiveRecord::RecordNotFound
    render json: { error: 'Note not found' }, status: :not_found
  end

  def note_params
    params.require(:note).permit(:title, :content, :notebook_id)
  end

  def handle_tags
    return unless params[:tag_names].is_a?(Array)
    
    tags = params[:tag_names].map do |name|
      current_user.tags.find_or_create_by(name: name.strip)
    end
    
    @note.tags = tags
  end
end
